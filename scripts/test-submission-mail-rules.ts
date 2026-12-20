/**
 * Tests the `*_submissions` and `mail` security rules against the local Firebase
 * emulators: that the known attacks fail, and that the contact form, listing
 * submissions, admin approve/manage and saved trips still work, and that visitor text
 * reaches the admins escaped. Nothing here can
 * reach production: it refuses to start outside an emulator run on a `demo-` project.
 *
 * Usage (build the functions first):
 *   npm --prefix functions run build
 *   firebase emulators:exec --only firestore,functions --project demo-tsa-rules "npx tsx scripts/test-submission-mail-rules.ts"
 *
 * Set RULES_FILE to test a different rules file, e.g. an older version. If the emulator
 * reports "Cannot determine backend specification", set FUNCTIONS_DISCOVERY_TIMEOUT=120.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, describe, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore';
import { addContactMessage } from '../src/firebase/firestore/messages';

const projectId = process.env.GCLOUD_PROJECT ?? '';
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':');
if (!projectId.startsWith('demo-') || !host || !port) {
  throw new Error(`Refusing to run: needs a demo- project inside emulators:exec (project "${projectId}").`);
}

const LISTING_TYPES = ['accommodations', 'service_providers', 'attractions', 'restaurants'] as const;
const ADMIN_EMAIL = 'maryke@travellingsouthafrica.co.za';
const OWNER = 'owner-uid';
const ATTACKER = 'attacker-uid';

const ADMIN_ONLY: Record<string, any> = {
  approved: true,
  approvedAt: new Date(0),
  approvedBy: ADMIN_EMAIL,
  expiresAt: new Date(0),
  ratingAverage: 5,
  ratingCount: 999,
  ratingBreakdown: { '5': 999 },
};

let env: RulesTestEnvironment;
let visitor: Firestore;
let owner: Firestore;
let attacker: Firestore;
let admin: Firestore;

// The library hands back the compat type, which the modular functions accept at runtime.
const as = (uid: string, email: string) =>
  env.authenticatedContext(uid, { email }).firestore() as unknown as Firestore;

/** Runs against the emulator with rules switched off, to seed and inspect data. */
async function unrestricted<T>(action: (db: Firestore) => Promise<T>): Promise<T> {
  let result!: T;
  await env.withSecurityRulesDisabled(async (context) => {
    result = await action(context.firestore() as unknown as Firestore);
  });
  return result;
}

/** What ListingForm in listing-form-tabs.tsx writes for each listing type. */
function submission(type: (typeof LISTING_TYPES)[number], uid = OWNER) {
  return {
    name: 'Casa Del Sol',
    townSlug: 'plettenberg-bay',
    physicalAddress: '1 Beach Road',
    category: 'Other',
    websiteUrl: '',
    contactEmail: 'bookings@example.com',
    description: 'A place by the sea.',
    ...(type === 'accommodations' ? { bookingSiteUrl: '' } : {}),
    ...(type !== 'attractions' ? { contactPhone: '0440000000' } : {}),
    submittedBy: uid,
    ownerUid: uid,
    ownerEmail: uid === OWNER ? 'owner@example.com' : 'attacker@example.com',
    imageUrls: [],
    createdAt: serverTimestamp(),
    status: 'pending',
  };
}

/** What addContactMessage() writes, with any fields overridden. */
function contactEmail(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Thandi',
    email: 'thandi@example.com',
    subject: 'Question',
    userMessage: 'Hello there',
    createdAt: serverTimestamp(),
    to: [ADMIN_EMAIL],
    replyTo: 'thandi@example.com',
    message: { subject: 'New Contact Message: Question', text: 'Hello there', html: '<p>Hello there</p>' },
    ...overrides,
  };
}

async function waitFor(check: () => Promise<boolean>, label: string) {
  for (let attempt = 0; attempt < 120; attempt++) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  assert.fail(`Timed out waiting for: ${label}`);
}

/** The HTML of the queued email with this subject, once a function has written it. */
async function emailHtml(subject: string): Promise<string> {
  const emails = query(collection(admin, 'mail'), where('message.subject', '==', subject));
  await waitFor(async () => (await getDocs(emails)).size === 1, `the email "${subject}"`);
  return (await getDocs(emails)).docs[0].data().message.html;
}

before(async () => {
  env = await initializeTestEnvironment({
    projectId,
    firestore: { host, port: Number(port), rules: readFileSync(process.env.RULES_FILE ?? 'firestore.rules', 'utf8') },
  });
  visitor = env.unauthenticatedContext().firestore() as unknown as Firestore;
  owner = as(OWNER, 'owner@example.com');
  attacker = as(ATTACKER, 'attacker@example.com');
  admin = as('admin-uid', ADMIN_EMAIL);
});

after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

for (const type of LISTING_TYPES) {
  describe(`${type}_submissions`, () => {
    const path = `${type}_submissions`;
    const seed = () => unrestricted((db) => setDoc(doc(db, path, 'theirs'), submission(type)));

    test('ATTACK: cannot overwrite another submission by claiming submittedBy', async () => {
      await seed();
      await assertFails(setDoc(doc(attacker, path, 'theirs'), submission(type, ATTACKER)));
    });
    test('ATTACK: cannot take over another submission with a partial update', async () => {
      await seed();
      await assertFails(updateDoc(doc(attacker, path, 'theirs'), { submittedBy: ATTACKER, contactEmail: 'x@evil.test' }));
    });
    test('ATTACK: cannot edit, read or delete another submission', async () => {
      await seed();
      await assertFails(updateDoc(doc(attacker, path, 'theirs'), { name: 'Hacked' }));
      await assertFails(getDoc(doc(attacker, path, 'theirs')));
      await assertFails(deleteDoc(doc(attacker, path, 'theirs')));
    });
    test('ATTACK: cannot create a submission in someone else\'s name, or signed out', async () => {
      await assertFails(addDoc(collection(attacker, path), submission(type, OWNER)));
      await assertFails(addDoc(collection(visitor, path), submission(type, OWNER)));
    });
    test('ATTACK: an owner cannot hand over or drop submittedBy', async () => {
      await seed();
      await assertFails(updateDoc(doc(owner, path, 'theirs'), { submittedBy: ATTACKER }));
      await assertFails(updateDoc(doc(owner, path, 'theirs'), { submittedBy: deleteField() }));
    });

    test('ATTACK: cannot create a submission that is already approved, or has no status', async () => {
      await assertFails(addDoc(collection(owner, path), { ...submission(type), status: 'approved' }));
      const { status: _status, ...withoutStatus } = submission(type);
      await assertFails(addDoc(collection(owner, path), withoutStatus));
    });
    test('ATTACK: an owner cannot change or drop status', async () => {
      await seed();
      for (const status of ['approved', 'rejected', deleteField()]) {
        await assertFails(updateDoc(doc(owner, path, 'theirs'), { status }));
      }
      await assertFails(updateDoc(doc(owner, path, 'theirs'), { name: 'New name', status: 'approved' }));
    });
    test('ATTACK: an owner cannot reset an approved submission to pending', async () => {
      await unrestricted((db) => setDoc(doc(db, path, 'theirs'), { ...submission(type), status: 'approved' }));
      await assertFails(updateDoc(doc(owner, path, 'theirs'), { status: 'pending' }));
    });
    for (const [field, value] of Object.entries(ADMIN_ONLY)) {
      test(`ATTACK: an owner cannot set, change or remove ${field}`, async () => {
        await assertFails(addDoc(collection(owner, path), { ...submission(type), [field]: value }));
        await seed();
        await assertFails(updateDoc(doc(owner, path, 'theirs'), { [field]: value }));
        await unrestricted((db) => updateDoc(doc(db, path, 'theirs'), { [field]: 'set by admin' }));
        await assertFails(updateDoc(doc(owner, path, 'theirs'), { [field]: value }));
        await assertFails(updateDoc(doc(owner, path, 'theirs'), { [field]: deleteField() }));
        // The field being there must not stop the owner editing the rest.
        await assertSucceeds(updateDoc(doc(owner, path, 'theirs'), { description: 'Edited' }));
      });
    }
    test('an admin can change status and every admin-only field', async () => {
      await seed();
      await assertSucceeds(updateDoc(doc(admin, path, 'theirs'), { status: 'approved', ...ADMIN_ONLY }));
      await assertSucceeds(updateDoc(doc(admin, path, 'theirs'), { status: 'pending' }));
    });

    test('a signed-in user can submit, read, edit and delete their own', async () => {
      const ref = await assertSucceeds(addDoc(collection(owner, path), submission(type)));
      await assertSucceeds(getDoc(ref));
      await assertSucceeds(getDocs(query(collection(owner, path), where('submittedBy', '==', OWNER))));
      await assertSucceeds(updateDoc(ref, { description: 'Edited' }));
      await assertSucceeds(deleteDoc(ref));
    });
    test('a submission still emails the admins', async () => {
      // Looked up by name: emails triggered by earlier tests can still be arriving.
      const name = `Notify ${type}`;
      await assertSucceeds(addDoc(collection(owner, path), { ...submission(type), name }));
      const emails = query(collection(admin, 'mail'), where('message.subject', '==', `New Listing Submission: ${name}`));
      await waitFor(async () => (await getDocs(emails)).size === 1, 'the new listing email');
    });
    test('visitor text in the new listing email is escaped and not clickable', async () => {
      const name = `<a href="https://evil.test">Log in ${type}</a>`;
      // Only an admin can send an ownerEmail that isn't their own.
      await assertSucceeds(addDoc(collection(admin, path), { ...submission(type), name, townSlug: '<img src=x>', ownerEmail: '<b>evil.test</b>' }));
      const html = await emailHtml(`New Listing Submission: ${name}`);
      assert.ok(html.includes(`&lt;a href=&quot;https[:]//evil[.]test&quot;&gt;Log in ${type}&lt;/a&gt;`), html);
      assert.doesNotMatch(html, /<(a|img|b)\b|:\/\//);
    });
    test('an admin can list, manage and delete any submission, and manage its public copy', async () => {
      await seed();
      await unrestricted((db) => setDoc(doc(db, type, 'theirs'), { ...submission(type), approved: true }));
      await assertSucceeds(getDocs(query(collection(admin, path), where('status', '==', 'pending'))));
      const updates = { physicalAddress: '2 New Road', contactPhone: '1', contactEmail: 'a@b.co', websiteUrl: '', bookingSiteUrl: '', imageUrls: [] };
      await assertSucceeds(updateDoc(doc(admin, path, 'theirs'), updates));
      await assertSucceeds(updateDoc(doc(admin, type, 'theirs'), updates));
      await assertSucceeds(deleteDoc(doc(admin, path, 'theirs')));
    });
    test('an admin can approve and un-approve; a normal user cannot', async () => {
      await seed();
      assert.equal(await callFunction('approveListing', { submissionId: 'theirs', collectionName: type }, 'attacker@example.com'), 403);
      assert.equal(await callFunction('approveListing', { submissionId: 'theirs', collectionName: type }, ADMIN_EMAIL), 200);
      const published = await getDoc(doc(visitor, type, 'theirs'));
      assert.equal(published.data()?.approved, true);
      assert.equal(await callFunction('unapproveListing', { docId: 'theirs', collectionName: type }, ADMIN_EMAIL), 200);
      assert.equal((await getDoc(doc(visitor, type, 'theirs'))).exists(), false);
    });
  });
}

/** Calls a callable function over HTTP with an unsigned token, which the emulator accepts. */
async function callFunction(name: string, data: object, email: string) {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const claims = { sub: 'caller', user_id: 'caller', email, aud: projectId, iss: `https://securetoken.google.com/${projectId}`, iat: now, exp: now + 3600 };
  const functionsHost = process.env.TEST_FUNCTIONS_HOST ?? '127.0.0.1:5001';
  const response = await fetch(`http://${functionsHost}/${projectId}/us-central1/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${encode({ alg: 'none', typ: 'JWT' })}.${encode(claims)}.` },
    body: JSON.stringify({ data }),
  });
  await response.text();
  return response.status;
}

describe('mail', () => {
  const send = (db: Firestore, data: object) => addDoc(collection(db, 'mail'), data);
  const message = contactEmail().message as Record<string, unknown>;

  test('the real contact form works signed out, signed in and as admin', async () => {
    const form = { name: "Zoë O'Brien", email: "zoe.o'brien+tsa@example.co.za", subject: 'Hi "there" <3', message: 'Line one\nLine two 🎉' };
    for (const db of [visitor, owner, admin]) {
      assert.equal((await addContactMessage(db, form)).success, true);
    }
  });
  test('the contact form works at its maximum lengths', async () => {
    const form = { name: 'n'.repeat(200), email: `${'e'.repeat(242)}@example.com`, subject: 's'.repeat(300), message: 'm'.repeat(10000) };
    assert.equal(form.email.length, 254);
    assert.equal((await addContactMessage(visitor, form)).success, true);
  });
  test('the contact form works when escaping makes a maximum-length message longest', async () => {
    for (const filler of ['"', '://', 'a.bb', '<']) {
      const fill = (length: number) => filler.repeat(length).slice(0, length);
      const form = { name: fill(200), email: 'a@example.com', subject: fill(300), message: fill(10000) };
      assert.equal((await addContactMessage(visitor, form)).success, true, filler);
    }
  });
  test('the contact form escapes visitor text and removes links', async () => {
    const link = '<a href="https://evil.test">Reset password</a>';
    assert.equal((await addContactMessage(visitor, { name: link, email: 'a@example.com', subject: link, message: link })).success, true);
    const sent = (await getDocs(collection(admin, 'mail'))).docs[0].data();
    assert.doesNotMatch(sent.message.html, /<a\b|:\/\//);
    assert.doesNotMatch(sent.message.text, /:\/\//);
    assert.ok(sent.message.html.includes('a@example.com'));
    assert.equal(sent.userMessage, link, 'the original is kept for the record');
  });
  test('a plain-text-only message is allowed', async () => {
    await assertSucceeds(send(visitor, contactEmail({ message: { subject: message.subject, text: 'Hi' } })));
  });

  const attacks: Record<string, object> = {
    'sending to a stranger': contactEmail({ to: ['victim@example.com'] }),
    'adding a stranger beside our inbox': contactEmail({ to: [ADMIN_EMAIL, 'victim@example.com'] }),
    'a string recipient': contactEmail({ to: 'victim@example.com' }),
    'the minimal spam doc': { to: ['victim@example.com'], message: { subject: 'Win', html: 'Spam' } },
    cc: contactEmail({ cc: ['victim@example.com'] }),
    bcc: contactEmail({ bcc: ['victim@example.com'] }),
    toUids: contactEmail({ toUids: ['someone'] }),
    from: contactEmail({ from: 'ceo@example.com' }),
    headers: contactEmail({ headers: { 'X-Test': '1' } }),
    template: contactEmail({ template: { name: 'any' } }),
    'attachments beside the message': contactEmail({ attachments: [{ path: 'https://evil.test/a' }] }),
    'attachments inside the message': contactEmail({ message: { ...message, attachments: [{ path: 'https://evil.test/a' }] } }),
    'a free-form email subject': contactEmail({ message: { ...message, subject: 'Invoice overdue' } }),
    'replyTo that differs from the sender': contactEmail({ replyTo: 'other@example.com' }),
    'several addresses in email': contactEmail({ email: 'a@x.co,b@x.co', replyTo: 'a@x.co,b@x.co' }),
    'an oversized message': contactEmail({ userMessage: 'm'.repeat(10001) }),
    'an oversized html body': contactEmail({ message: { ...message, html: 'h'.repeat(70001) } }),
    'an oversized text body': contactEmail({ message: { ...message, text: 't'.repeat(20001) } }),
    'a disguised link in raw html': contactEmail({ message: { ...message, html: '<p><a href="https://evil.test">Log in</a></p>' } }),
    'an image in raw html': contactEmail({ message: { ...message, html: '<p>Hi</p>\n<img src="https://evil.test/a.png">' } }),
    'an allowed tag carrying attributes': contactEmail({ message: { ...message, html: '<p style="position:fixed">Hi</p>' } }),
    'a made-up createdAt': contactEmail({ createdAt: new Date(0) }),
  };
  for (const [name, data] of Object.entries(attacks)) {
    test(`ATTACK: ${name} is refused`, async () => {
      await assertFails(send(visitor, data));
      await assertFails(send(attacker, data));
    });
  }

  test('ATTACK: visitors and users cannot read, change or delete queued mail', async () => {
    await unrestricted((db) => setDoc(doc(db, 'mail', 'queued'), contactEmail()));
    for (const db of [visitor, attacker]) {
      await assertFails(getDoc(doc(db, 'mail', 'queued')));
      await assertFails(updateDoc(doc(db, 'mail', 'queued'), { to: ['victim@example.com'] }));
      await assertFails(setDoc(doc(db, 'mail', 'queued'), contactEmail()));
      await assertFails(deleteDoc(doc(db, 'mail', 'queued')));
    }
  });
  test('an admin can still read and manage queued mail', async () => {
    await unrestricted((db) => setDoc(doc(db, 'mail', 'queued'), contactEmail()));
    await assertSucceeds(getDocs(collection(admin, 'mail')));
    await assertSucceeds(updateDoc(doc(admin, 'mail', 'queued'), { handled: true }));
    await assertSucceeds(deleteDoc(doc(admin, 'mail', 'queued')));
  });
});

describe('contactMessages (legacy)', () => {
  const entry = { name: 'Old <b>form</b>', email: 'a@example.com', subject: 'Legacy', userMessage: 'Go to <a href="https://evil.test">this</a>', createdAt: serverTimestamp() };

  test('ATTACK: nobody can create an entry from a browser, not even an admin', async () => {
    for (const db of [visitor, attacker, admin]) {
      await assertFails(addDoc(collection(db, 'contactMessages'), entry));
      await assertFails(setDoc(doc(db, 'contactMessages', 'chosen-id'), entry));
    }
  });
  test('ATTACK: visitors and users cannot read, change or delete old entries', async () => {
    await unrestricted((db) => setDoc(doc(db, 'contactMessages', 'old'), entry));
    for (const db of [visitor, attacker]) {
      await assertFails(getDoc(doc(db, 'contactMessages', 'old')));
      await assertFails(updateDoc(doc(db, 'contactMessages', 'old'), { name: 'x' }));
      await assertFails(deleteDoc(doc(db, 'contactMessages', 'old')));
    }
  });
  test('an admin can still read, update and delete old entries', async () => {
    await unrestricted((db) => setDoc(doc(db, 'contactMessages', 'old'), entry));
    await assertSucceeds(getDocs(collection(admin, 'contactMessages')));
    await assertSucceeds(updateDoc(doc(admin, 'contactMessages', 'old'), { handled: true }));
    await assertSucceeds(deleteDoc(doc(admin, 'contactMessages', 'old')));
  });
  test('the function still listening to it escapes visitor text', async () => {
    const subject = 'Escaping check';
    await unrestricted((db) => addDoc(collection(db, 'contactMessages'), { ...entry, subject }));
    const html = await emailHtml(`New Contact Message from ${entry.name}: ${subject}`);
    assert.doesNotMatch(html, /<(a|b)\b|:\/\//);
    assert.ok(html.includes('https[:]//evil[.]test'), html);
  });
});

describe('saved trips', () => {
  const trip = { name: 'Garden Route', userId: OWNER, towns: [], sightIds: [], accommodationIds: [], serviceProviderIds: [], createdAt: serverTimestamp() };

  test('a user can create, list, update and delete their own trips', async () => {
    const ref = await assertSucceeds(addDoc(collection(owner, `users/${OWNER}/trips`), trip));
    await assertSucceeds(getDocs(collection(owner, `users/${OWNER}/trips`)));
    await assertSucceeds(updateDoc(ref, { towns: [{ slug: 'knysna', notes: '' }], sightIds: ['a'] }));
    await assertSucceeds(deleteDoc(ref));
  });
  test('ATTACK: nobody can read or change another user\'s trips', async () => {
    await unrestricted((db) => setDoc(doc(db, `users/${OWNER}/trips/t1`), trip));
    for (const db of [visitor, attacker]) {
      await assertFails(getDoc(doc(db, `users/${OWNER}/trips/t1`)));
      await assertFails(updateDoc(doc(db, `users/${OWNER}/trips/t1`), { userId: ATTACKER }));
    }
  });
});
