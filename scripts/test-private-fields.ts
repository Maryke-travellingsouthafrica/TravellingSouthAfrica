/**
 * Tests that login emails stay off the public listings: the security rules, approveListing /
 * unapproveListing, the list of public fields, and scripts/remove-private-listing-fields.ts.
 * Nothing here can reach production: it refuses to start outside an emulator run on a
 * `demo-` project, and the migration script is only ever pointed at that emulator.
 *
 * Usage (build the functions first):
 *   npm --prefix functions run build
 *   firebase emulators:exec --only firestore,functions --project demo-tsa-private "npx tsx scripts/test-private-fields.ts"
 *
 * Set RULES_FILE to test a different rules file. If the emulator reports "Cannot determine
 * backend specification", set FUNCTIONS_DISCOVERY_TIMEOUT=120.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, afterEach, before, beforeEach, describe, test } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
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
import { PRIVATE_FIELDS, PUBLIC_FIELDS, RATING_FIELDS, toPublicListing, unexpectedFields } from '../functions/src/public-listing';

const projectId = process.env.GCLOUD_PROJECT ?? '';
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':');
if (!projectId.startsWith('demo-') || !host || !port) {
  throw new Error(`Refusing to run: needs a demo- project inside emulators:exec (project "${projectId}").`);
}

const LISTING_TYPES = ['accommodations', 'service_providers', 'attractions', 'restaurants'] as const;
const ADMINS = ['maryke@travellingsouthafrica.co.za', 'charles@travellingsouthafrica.co.za'];
const OWNER = 'owner-uid';
const OWNER_EMAIL = 'owner@example.com';
const ATTACKER_EMAIL = 'attacker@example.com';
const RATING = { ratingAverage: 4.5, ratingCount: 2, ratingBreakdown: { '1': 0, '2': 0, '3': 0, '4': 1, '5': 1 } };

type Data = Record<string, any>;

let env: RulesTestEnvironment;
let visitor: Firestore;
let owner: Firestore;
let attacker: Firestore;
let admin: Firestore;

// The library hands back the compat type, which the modular functions accept at runtime.
const as = (uid: string, email: string) => env.authenticatedContext(uid, { email }).firestore() as unknown as Firestore;

async function unrestricted<T>(action: (db: Firestore) => Promise<T>): Promise<T> {
  let result!: T;
  await env.withSecurityRulesDisabled(async (context) => {
    result = await action(context.firestore() as unknown as Firestore);
  });
  return result;
}

const seed = (docPath: string, data: Data) => unrestricted((db) => setDoc(doc(db, docPath), data));
const read = (docPath: string) => unrestricted(async (db) => (await getDoc(doc(db, docPath))).data() as Data | undefined);

/** What ListingForm in listing-form-tabs.tsx writes. */
function submission(overrides: Data = {}): Data {
  return {
    name: 'Casa Del Sol',
    townSlug: 'plettenberg-bay',
    physicalAddress: '1 Beach Road',
    category: 'Other',
    websiteUrl: 'https://example.com',
    bookingSiteUrl: 'https://booking.example.com',
    contactEmail: 'bookings@example.com',
    contactPhone: '0440000000',
    description: 'A place by the sea.',
    submittedBy: OWNER,
    ownerUid: OWNER,
    ownerEmail: OWNER_EMAIL,
    imageUrls: ['https://example.com/a.webp'],
    createdAt: serverTimestamp(),
    status: 'pending',
    ...overrides,
  };
}

function without(data: Data, ...fields: string[]): Data {
  return Object.fromEntries(Object.entries(data).filter(([key]) => !fields.includes(key)));
}

/** Calls a callable function over HTTP with an unsigned token, which the emulator accepts. */
async function callFunction(name: string, data: object, email = ADMINS[0]) {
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

const approve = async (type: string, id: string) =>
  assert.equal(await callFunction('approveListing', { submissionId: id, collectionName: type }), 200);
const unapprove = async (type: string, id: string) =>
  assert.equal(await callFunction('unapproveListing', { docId: id, collectionName: type }), 200);

before(async () => {
  env = await initializeTestEnvironment({
    projectId,
    firestore: { host, port: Number(port), rules: readFileSync(process.env.RULES_FILE ?? 'firestore.rules', 'utf8') },
  });
  visitor = env.unauthenticatedContext().firestore() as unknown as Firestore;
  owner = as(OWNER, OWNER_EMAIL);
  attacker = as('attacker-uid', ATTACKER_EMAIL);
  admin = as('admin-uid', ADMINS[0]);
});

after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

for (const type of LISTING_TYPES) {
  const submissions = `${type}_submissions`;

  describe(`${type}: what a visitor can see`, () => {
    test('a newly approved listing has every public field and no login email', async () => {
      await seed(`${submissions}/a`, submission());
      await approve(type, 'a');
      const listing = (await assertSucceeds(getDoc(doc(visitor, type, 'a')))).data() as Data;
      const listed = (await assertSucceeds(getDocs(collection(visitor, type)))).docs[0].data();
      for (const data of [listing, listed]) {
        assert.doesNotMatch(JSON.stringify(data), /ownerEmail|approvedBy|owner@example\.com|maryke@/);
      }
      const { createdAt: _createdAt, ...expected } = without(submission(), 'ownerEmail');
      for (const [field, value] of Object.entries(expected)) assert.deepEqual(listing[field], value, field);
      assert.ok(listing.createdAt && listing.approvedAt);
      assert.equal(listing.approved, true);
    });
    test('a field nobody has listed as public is not published', async () => {
      await seed(`${submissions}/a`, submission({ ownerPhone: '0820000000' }));
      await approve(type, 'a');
      assert.equal('ownerPhone' in (await read(`${type}/a`))!, false);
    });
    test('ATTACK: a visitor or another user cannot read the submission that holds the emails', async () => {
      await seed(`${submissions}/a`, submission());
      for (const db of [visitor, attacker]) {
        await assertFails(getDoc(doc(db, submissions, 'a')));
        await assertFails(getDocs(collection(db, submissions)));
      }
    });
  });

  describe(`${type}: the owner`, () => {
    test('can still read and edit their own submission, before and after approval', async () => {
      await seed(`${submissions}/a`, submission());
      await assertSucceeds(updateDoc(doc(owner, submissions, 'a'), { description: 'Edited' }));
      await approve(type, 'a');
      await assertSucceeds(updateDoc(doc(owner, submissions, 'a'), { contactPhone: '1' }));
      const own = (await assertSucceeds(getDoc(doc(owner, submissions, 'a')))).data() as Data;
      assert.equal(own.ownerEmail, OWNER_EMAIL);
      await assertSucceeds(getDocs(query(collection(owner, submissions), where('submittedBy', '==', OWNER))));
    });
    test('ATTACK: cannot edit the public listing or someone else\'s submission', async () => {
      await seed(`${submissions}/a`, submission());
      await approve(type, 'a');
      await assertFails(updateDoc(doc(owner, type, 'a'), { description: 'Edited' }));
      await assertFails(updateDoc(doc(attacker, submissions, 'a'), { description: 'Edited' }));
    });
  });

  describe(`${type}: ownerEmail on a submission`, () => {
    test('a user can submit with their own email', async () => {
      await assertSucceeds(addDoc(collection(owner, submissions), submission()));
    });
    test('ATTACK: a user cannot submit with another email, an admin\'s, or none', async () => {
      for (const ownerEmail of [ATTACKER_EMAIL, ADMINS[0], '', null]) {
        await assertFails(addDoc(collection(owner, submissions), submission({ ownerEmail })));
      }
      await assertFails(addDoc(collection(owner, submissions), without(submission(), 'ownerEmail')));
    });
    test('ATTACK: a user cannot change, remove or later add it', async () => {
      await seed(`${submissions}/a`, submission());
      for (const ownerEmail of [ATTACKER_EMAIL, ADMINS[0], deleteField()]) {
        await assertFails(updateDoc(doc(owner, submissions, 'a'), { ownerEmail }));
      }
      await seed(`${submissions}/b`, without(submission(), 'ownerEmail'));
      await assertFails(updateDoc(doc(owner, submissions, 'b'), { ownerEmail: ADMINS[0] }));
      await assertSucceeds(updateDoc(doc(owner, submissions, 'b'), { description: 'Edited' }));
    });
    test('an account with no email can still submit, as before, but not claim one', async () => {
      const noEmail = env.authenticatedContext(OWNER).firestore() as unknown as Firestore;
      await assertSucceeds(addDoc(collection(noEmail, submissions), submission({ ownerEmail: null })));
      await assertFails(addDoc(collection(noEmail, submissions), submission()));
    });
    test('either admin can submit with their own email, a client\'s, or none', async () => {
      for (const email of ADMINS) {
        const db = as(`uid-${email}`, email);
        for (const ownerEmail of [email, 'client@example.com', null]) {
          await assertSucceeds(addDoc(collection(db, submissions), submission({ submittedBy: `uid-${email}`, ownerEmail })));
        }
        await assertSucceeds(addDoc(collection(db, submissions), without(submission(), 'ownerEmail')));
      }
    });
    test('an admin can set, change and remove it on any submission', async () => {
      await seed(`${submissions}/a`, submission());
      await assertSucceeds(updateDoc(doc(admin, submissions, 'a'), { ownerEmail: 'client@example.com' }));
      await assertSucceeds(updateDoc(doc(admin, submissions, 'a'), { ownerEmail: deleteField() }));
      await assertSucceeds(updateDoc(doc(admin, submissions, 'a'), { ownerEmail: OWNER_EMAIL }));
    });
  });

  describe(`${type}: admin work on the public listing`, () => {
    for (const field of PRIVATE_FIELDS) {
      test(`${field} cannot be put on a public listing, even by an admin`, async () => {
        await assertFails(addDoc(collection(admin, type), { name: 'New', [field]: ADMINS[0] }));
        await assertSucceeds(setDoc(doc(admin, type, 'a'), { name: 'New' }));
        await assertFails(updateDoc(doc(admin, type, 'a'), { [field]: ADMINS[0] }));
        await seed(`${type}/old`, { name: 'Old', [field]: 'old@example.com' });
        await assertFails(updateDoc(doc(admin, type, 'old'), { [field]: ADMINS[0] }));
      });
    }
    test('an admin can edit or delete a listing that still has the old emails, and can remove them', async () => {
      const old = { ...submission(), approvedBy: ADMINS[0], approved: true };
      await seed(`${type}/a`, old);
      await assertSucceeds(updateDoc(doc(admin, type, 'a'), { contactPhone: '1', imageUrls: [] }));
      await assertSucceeds(updateDoc(doc(admin, type, 'a'), { ownerEmail: deleteField(), approvedBy: deleteField() }));
      await assertSucceeds(deleteDoc(doc(admin, type, 'a')));
    });
    test('the admin panel still has the owner\'s email, and now who approved it and when', async () => {
      await seed(`${submissions}/a`, submission());
      await approve(type, 'a');
      const listed = await assertSucceeds(getDocs(query(collection(admin, submissions), where('status', '==', 'approved'))));
      const data = listed.docs[0].data();
      assert.equal(data.ownerEmail, OWNER_EMAIL);
      assert.equal(data.approvedBy, ADMINS[0]);
      assert.ok(data.approvedAt);
    });
  });

  describe(`${type}: re-approving`, () => {
    test('keeps the ratings, expiry date and admin edits of a live listing', async () => {
      await seed(`${submissions}/a`, submission());
      await approve(type, 'a');
      // What an admin's Save in Manage writes to both copies, then what only the public copy holds.
      const edits = { physicalAddress: '2 New Road', contactPhone: '1', contactEmail: 'a@b.co', websiteUrl: '', bookingSiteUrl: '', imageUrls: ['https://example.com/new.webp'] };
      await assertSucceeds(updateDoc(doc(admin, submissions, 'a'), edits));
      await assertSucceeds(updateDoc(doc(admin, type, 'a'), edits));
      const expiresAt = new Date('2027-06-30T00:00:00Z');
      await unrestricted((db) => updateDoc(doc(db, type, 'a'), { expiresAt }));
      await seedReviews(type, 'a');
      await approve(type, 'a');
      const listing = (await read(`${type}/a`))!;
      assert.deepEqual(Object.fromEntries(RATING_FIELDS.map((field) => [field, listing[field]])), RATING);
      assert.equal(listing.expiresAt.toDate().getTime(), expiresAt.getTime());
      for (const [field, value] of Object.entries(edits)) assert.deepEqual(listing[field], value, field);
      assert.ok(listing.approvedAt);
      for (const field of PRIVATE_FIELDS) assert.equal(field in listing, false, field);
    });
    test('un-approving and approving again brings back the ratings and expiry date', async () => {
      await seed(`${submissions}/a`, submission());
      await approve(type, 'a');
      const expiresAt = new Date('2027-06-30T00:00:00Z');
      await unrestricted((db) => updateDoc(doc(db, type, 'a'), { expiresAt }));
      await seedReviews(type, 'a');
      await unapprove(type, 'a');
      assert.equal(await read(`${type}/a`), undefined);
      assert.equal((await read(`${submissions}/a`))!.status, 'pending');
      await approve(type, 'a');
      const listing = (await read(`${type}/a`))!;
      assert.deepEqual(Object.fromEntries(RATING_FIELDS.map((field) => [field, listing[field]])), RATING);
      assert.equal(listing.expiresAt.toDate().getTime(), expiresAt.getTime());
    });
    test('clears the old emails from a listing that has not been migrated', async () => {
      await seed(`${submissions}/a`, submission({ status: 'approved' }));
      await seed(`${type}/a`, submission({ approved: true, approvedBy: ADMINS[1] }));
      await approve(type, 'a');
      const listing = (await read(`${type}/a`))!;
      for (const field of PRIVATE_FIELDS) assert.equal(field in listing, false, field);
    });
  });
}

/** Two approved reviews, waiting until onReviewWritten has put the rating on the listing. */
async function seedReviews(type: string, listingId: string) {
  const listingType = { accommodations: 'accommodation', service_providers: 'service_provider', restaurants: 'restaurant', attractions: 'attraction' }[type];
  for (const rating of [4, 5]) {
    await seed(`reviews/${listingId}_r${rating}`, { listingId, listingType, listingTitle: 'Casa Del Sol', rating, status: 'approved', createdAt: new Date() });
  }
  for (let attempt = 0; attempt < 120; attempt++) {
    if ((await read(`${type}/${listingId}`))?.ratingCount === 2) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  assert.fail('Timed out waiting for the rating');
}

describe('the list of public fields', () => {
  const source = (file: string) => readFileSync(path.join(__dirname, '..', file), 'utf8');
  const accountedFor = [...PUBLIC_FIELDS, ...PRIVATE_FIELDS, 'termsAndConditions'];

  test('covers every field on the Add Your Listing form', () => {
    const form = source('src/components/add-listing/listing-form-tabs.tsx');
    const schemas = [...form.matchAll(/const \w+Schema = z\.object\(\{([\s\S]*?)\r?\n\}\);/g)];
    assert.equal(schemas.length, 3);
    const fields = schemas.flatMap((schema) => [...schema[1].matchAll(/^ {2}(\w+):/gm)].map((match) => match[1]));
    const extras = [...form.match(/const docData = \{([\s\S]*?)\};/)![1].matchAll(/^\s+(\w+)(?=[:,])/gm)].map((match) => match[1]);
    assert.ok(fields.length > 20 && extras.includes('ownerEmail') && extras.includes('imageUrls'));
    for (const field of [...fields, ...extras]) assert.ok(accountedFor.includes(field), `${field} is not in PUBLIC_FIELDS or PRIVATE_FIELDS`);
  });
  test('covers every field an admin can edit', () => {
    const updates = source('src/components/admin/admin-listings-panel.tsx').match(/const updates = \{([^}]*)\}/)![1];
    const fields = updates.split(',').map((field) => field.split(':')[0].trim()).filter(Boolean);
    assert.equal(fields.length, 7); // 7 since the admin can edit the description (Prompt 8)
    for (const field of fields) assert.ok(PUBLIC_FIELDS.includes(field), field);
  });
  test('the rules lock the same private fields', () => {
    const list = source('firestore.rules').match(/function privateListingFields\(\) \{\s*return \[([^\]]*)\]/)![1];
    assert.deepEqual([...list.matchAll(/'(\w+)'/g)].map((match) => match[1]), PRIVATE_FIELDS);
  });
  test('a rating on the submission is ignored and the published one kept', () => {
    const listing = toPublicListing({ name: 'A', ratingAverage: 5, ratingCount: 999 }, RATING);
    assert.deepEqual(listing, { ...RATING, name: 'A' });
  });
  test('only unexpected fields are reported', () => {
    assert.deepEqual(unexpectedFields({ ...submission(), approvedBy: 'x', ratingCount: 1, ownerPhone: '1' }), ['ownerPhone']);
  });
});

describe('remove-private-listing-fields.ts', () => {
  let backupDir: string;
  beforeEach(() => { backupDir = mkdtempSync(path.join(tmpdir(), 'tsa-backup-')); });
  afterEach(() => rmSync(backupDir, { recursive: true, force: true }));

  function run(args: string[], environment: Record<string, string> = {}) {
    const result = spawnSync(process.execPath, ['--import', 'tsx', path.join(__dirname, 'remove-private-listing-fields.ts'), ...args], {
      encoding: 'utf8',
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, FIRESTORE_EMULATOR_HOST: `${host}:${port}`, GCLOUD_PROJECT: projectId, ...environment },
    });
    return { status: result.status, output: result.stdout + result.stderr };
  }
  const apply = () => run(['--apply', `--backup-dir=${backupDir}`]);
  const backups = () => readdirSync(backupDir).map((file) => JSON.parse(readFileSync(path.join(backupDir, file), 'utf8')));

  /** Every doc in the eight listing collections, to compare before and after. */
  async function everything() {
    const all: Data = {};
    for (const type of LISTING_TYPES) {
      for (const name of [type, `${type}_submissions`]) {
        const docs = await unrestricted((db) => getDocs(collection(db, name)));
        for (const d of docs.docs) all[`${name}/${d.id}`] = d.data();
      }
    }
    return JSON.parse(JSON.stringify(all)) as Data;
  }

  /** One listing per case in each collection. */
  async function seedCases() {
    for (const type of LISTING_TYPES) {
      const listing = { ...submission(), ...RATING, approved: true, approvedBy: ADMINS[0] };
      await seed(`${type}/matching`, listing);
      await seed(`${type}_submissions/matching`, submission({ approvedBy: ADMINS[0] }));
      await seed(`${type}/missing`, listing);
      await seed(`${type}_submissions/missing`, without(submission(), 'ownerEmail'));
      await seed(`${type}/different`, listing);
      await seed(`${type}_submissions/different`, submission({ ownerEmail: 'someone-else@example.com' }));
      await seed(`${type}/orphan`, listing);
      await seed(`${type}/clean`, without(listing, ...PRIVATE_FIELDS));
      await seed(`${type}_submissions/clean`, submission());
    }
  }

  test('a run without --apply changes nothing, writes no backup and prints no full email', async () => {
    await seedCases();
    const before = await everything();
    for (const args of [[], ['--dry-run']]) {
      const { status, output } = run([...args, `--backup-dir=${backupDir}`]);
      assert.equal(status, 0, output);
      assert.match(output, /DRY RUN/);
      assert.match(output, /12 listing\(s\) to clean, 12 field\(s\) skipped/);
      assert.doesNotMatch(output, /owner@example\.com|someone-else@|maryke@/);
    }
    assert.deepEqual(await everything(), before);
    assert.equal(readdirSync(backupDir).length, 0);
  });

  test('--apply handles every case, touches nothing else, and loses no value', async () => {
    await seedCases();
    const before = await everything();
    const { status, output } = apply();
    assert.equal(status, 0, output);
    const now = await everything();

    const expected: Data = structuredClone(before);
    for (const type of LISTING_TYPES) {
      for (const id of ['matching', 'missing']) {
        expected[`${type}/${id}`] = without(expected[`${type}/${id}`], ...PRIVATE_FIELDS);
      }
      expected[`${type}/different`] = without(expected[`${type}/different`], 'approvedBy');
      Object.assign(expected[`${type}_submissions/missing`], { ownerEmail: OWNER_EMAIL, approvedBy: ADMINS[0] });
      Object.assign(expected[`${type}_submissions/different`], { approvedBy: ADMINS[0] });
    }
    assert.deepEqual(now, expected);

    const visible = (await getDoc(doc(visitor, 'accommodations/matching'))).data();
    assert.doesNotMatch(JSON.stringify(visible), /ownerEmail|approvedBy|owner@example\.com|maryke@/);
    assert.match(output, /Cleaned 12 listing\(s\)\. 8 public listing\(s\) still hold/);
  });

  test('--apply writes a backup first and reminds you to delete it', async () => {
    await seedCases();
    const { output } = apply();
    const [backup] = backups();
    assert.equal(backup.length, 12);
    assert.deepEqual(backup.find((entry: Data) => entry.collection === 'attractions' && entry.id === 'missing'), {
      collection: 'attractions',
      id: 'missing',
      removed: { ownerEmail: OWNER_EMAIL, approvedBy: ADMINS[0] },
      copied: ['ownerEmail', 'approvedBy'],
    });
    assert.match(output, /REMINDER[\s\S]*DELETE IT: .*private-listing-fields-backup-/);
  });

  test('a second run changes nothing and writes no second backup', async () => {
    await seedCases();
    apply();
    const before = await everything();
    const { status, output } = apply();
    assert.equal(status, 0, output);
    assert.match(output, /Nothing to do/);
    assert.deepEqual(await everything(), before);
    assert.equal(readdirSync(backupDir).length, 1);
  });

  test('it refuses bad options, a committable backup folder, and a real project beside an emulator', async () => {
    await seedCases();
    const before = await everything();
    assert.equal(run(['--aply']).status, 1);
    assert.equal(run(['--apply', '--dry-run']).status, 1);
    assert.match(run(['--apply', '--backup-dir=src']).output, /Refusing/);
    assert.equal(run(['--apply', '--backup-dir=src']).status, 1);
    assert.equal(run([`--backup-dir=${backupDir}`], { GCLOUD_PROJECT: 'not-a-demo' }).status, 1);
    assert.deepEqual(await everything(), before);
  });
});
