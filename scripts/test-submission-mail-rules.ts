/**
 * Tests the `*_submissions` and `mail` security rules against the local Firebase
 * emulators: that the known attacks fail, and that the contact form, listing
 * submissions, admin approve/manage and saved trips still work. Nothing here can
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
    ownerEmail: 'owner@example.com',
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
    'an oversized html body': contactEmail({ message: { ...message, html: 'h'.repeat(12001) } }),
    'an oversized text body': contactEmail({ message: { ...message, text: 't'.repeat(12001) } }),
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
