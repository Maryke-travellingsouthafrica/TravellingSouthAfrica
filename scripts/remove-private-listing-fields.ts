/**
 * Removes login emails (ownerEmail and approvedBy) from the public listings, where anyone
 * could read them. They stay on each listing's submission, which only its owner and the
 * admins can read.
 *
 * For each field on each public listing:
 *   - the submission has the same value:   removed from the public listing
 *   - the submission doesn't have it:      copied to the submission, then removed (one transaction)
 *   - the submission has another value:    skipped and reported
 *   - there is no submission:              skipped and reported
 *
 * Deploy approveListing first, or new approvals will publish the emails again.
 * Safe to re-run: cleaned listings are left alone.
 *
 * Usage:
 *   npx tsx scripts/remove-private-listing-fields.ts            (dry run, writes nothing)
 *   npx tsx scripts/remove-private-listing-fields.ts --apply    (writes a backup, then Firestore)
 *
 * The backup goes to the git-ignored exports/ folder, or to --backup-dir=<folder outside the project>.
 * Requires: service-account.json in the project root (git-ignored), except against the emulator.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PRIVATE_FIELDS } from '../functions/src/public-listing';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const admin = require('firebase-admin');

const COLLECTIONS = ['accommodations', 'service_providers', 'restaurants', 'attractions'];
const ROOT = path.resolve(__dirname, '..');

type Doc = Record<string, unknown>;
type Plan = { remove: string[]; copy: string[]; skip: { field: string; reason: string }[] };

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function parseArgs() {
  let apply = false;
  let backupDir = path.join(ROOT, 'exports');
  for (const arg of process.argv.slice(2)) {
    if (arg === '--apply') apply = true;
    else if (arg.startsWith('--backup-dir=')) backupDir = path.resolve(arg.slice('--backup-dir='.length));
    else if (arg !== '--dry-run') fail(`Unknown option: ${arg}`);
  }
  if (apply && process.argv.includes('--dry-run')) fail('Use either --dry-run or --apply, not both.');

  // Anywhere else in the project could be committed by accident.
  const fromRoot = path.relative(ROOT, backupDir);
  const inProject = !fromRoot.startsWith('..') && !path.isAbsolute(fromRoot);
  if (inProject && fromRoot.split(path.sep)[0] !== 'exports') {
    fail('Refusing that --backup-dir: inside the project, backups may only go in exports/, which is git-ignored.');
  }
  return { apply, backupDir };
}

function connect() {
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    const projectId = process.env.GCLOUD_PROJECT ?? '';
    if (!projectId.startsWith('demo-')) fail(`Emulator host is set, but the project "${projectId}" isn't a demo- one.`);
    admin.initializeApp({ projectId });
    return { db: admin.firestore(), target: `emulator (${projectId})` };
  }
  const keyFile = path.join(ROOT, 'service-account.json');
  if (!existsSync(keyFile)) fail('service-account.json not found in the project root.');
  const serviceAccount = JSON.parse(readFileSync(keyFile, 'utf8'));
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  return { db: admin.firestore(), target: `PRODUCTION (${serviceAccount.project_id})` };
}

/** Enough to recognise an address you already know, without printing it. */
function mask(value: unknown) {
  const [name, domain] = String(value).split('@');
  return domain ? `${name.slice(0, 1)}***@${domain.slice(0, 1)}***` : `${String(value).slice(0, 1)}***`;
}

function planListing(listing: Doc, submission: Doc | undefined): Plan {
  const plan: Plan = { remove: [], copy: [], skip: [] };
  for (const field of PRIVATE_FIELDS) {
    const value = listing[field];
    if (value === undefined) continue;
    const kept = submission?.[field];
    if (!submission) {
      plan.skip.push({ field, reason: `no submission exists, so this is the only copy (${mask(value)})` });
    } else if (kept === value || value === null || value === '') {
      plan.remove.push(field);
    } else if (kept === undefined || kept === null || kept === '') {
      plan.copy.push(field);
      plan.remove.push(field);
    } else {
      plan.skip.push({ field, reason: `public ${mask(value)}, submission ${mask(kept)}` });
    }
  }
  return plan;
}

const pick = (data: Doc, fields: string[]) => Object.fromEntries(fields.map((field) => [field, data[field]]));

async function main() {
  const { apply, backupDir } = parseArgs();
  const { db, target } = connect();
  console.log(`${apply ? 'APPLYING' : 'DRY RUN, nothing will be written'}: ${target}\n`);

  const planned: { collection: string; id: string; removed: Doc; copied: string[] }[] = [];
  let skipped = 0;

  for (const collection of COLLECTIONS) {
    const [listings, submissions] = await Promise.all([
      db.collection(collection).get(),
      db.collection(`${collection}_submissions`).get(),
    ]);
    const submissionById = new Map<string, Doc>(submissions.docs.map((d: any) => [d.id, d.data()]));
    let clean = 0;
    const removals: Record<string, number> = {};
    const copies: Record<string, number> = {};
    const skips: string[] = [];

    for (const doc of listings.docs) {
      const data = doc.data() as Doc;
      const plan = planListing(data, submissionById.get(doc.id));
      if (plan.remove.length === 0 && plan.skip.length === 0) clean++;
      for (const field of plan.remove) removals[field] = (removals[field] ?? 0) + 1;
      for (const field of plan.copy) copies[field] = (copies[field] ?? 0) + 1;
      for (const { field, reason } of plan.skip) skips.push(`    ${doc.id} "${data.name}": ${field}: ${reason}`);
      if (plan.remove.length > 0) {
        planned.push({ collection, id: doc.id, removed: pick(data, plan.remove), copied: plan.copy });
      }
    }

    console.log(`${collection}: ${listings.size} public listings, ${clean} already clean`);
    for (const field of PRIVATE_FIELDS) {
      if (removals[field]) {
        console.log(`  ${field}: remove from ${removals[field]}, of which ${copies[field] ?? 0} are first copied to the submission`);
      }
    }
    if (skips.length > 0) console.log(`  SKIPPED, needs a decision:\n${skips.join('\n')}`);
    skipped += skips.length;
  }

  console.log(`\n${planned.length} listing(s) to clean, ${skipped} field(s) skipped.`);

  if (!apply) {
    console.log('Dry run only. Run again with --apply to make these changes.');
    return;
  }
  if (planned.length === 0) {
    console.log('Nothing to do.');
    return;
  }

  mkdirSync(backupDir, { recursive: true });
  const backupFile = path.join(backupDir, `private-listing-fields-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  writeFileSync(backupFile, JSON.stringify(planned, null, 2), { encoding: 'utf8', flag: 'wx' });
  console.log(`Backup written: ${backupFile}\n`);

  let cleaned = 0;
  const changed: string[] = [];
  for (const { collection, id, removed } of planned) {
    const listingRef = db.collection(collection).doc(id);
    const submissionRef = db.collection(`${collection}_submissions`).doc(id);
    const done = await db.runTransaction(async (transaction: any) => {
      const [listing, submission] = await transaction.getAll(listingRef, submissionRef);
      if (!listing.exists) return false;
      // Planned again on fresh data, and left alone if it no longer matches the backup.
      const plan = planListing(listing.data(), submission.data());
      const fields = Object.keys(removed);
      if (plan.remove.join() !== fields.join() || fields.some((field) => listing.get(field) !== removed[field])) return false;
      if (plan.copy.length > 0) transaction.update(submissionRef, pick(listing.data(), plan.copy));
      transaction.update(listingRef, Object.fromEntries(fields.map((field) => [field, admin.firestore.FieldValue.delete()])));
      return true;
    });
    if (done) cleaned++;
    else changed.push(`${collection}/${id}`);
  }

  let remaining = 0;
  for (const collection of COLLECTIONS) {
    const listings = await db.collection(collection).get();
    remaining += listings.docs.filter((d: any) => PRIVATE_FIELDS.some((field) => d.get(field) !== undefined)).length;
  }

  console.log(`Cleaned ${cleaned} listing(s). ${remaining} public listing(s) still hold a login email.`);
  if (changed.length > 0) console.log(`Changed while this was running, so left alone (run it again): ${changed.join(', ')}`);
  console.log(
    '\nREMINDER: the backup contains personal email addresses. Once you have checked the live site,\n' +
      `DELETE IT: ${backupFile}`
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Failed:', error);
    process.exit(1);
  });
