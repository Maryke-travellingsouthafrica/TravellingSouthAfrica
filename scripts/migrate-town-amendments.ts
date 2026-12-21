/**
 * Firestore migration for the December 2026 town amendments (brief section 5,
 * client-brief-2026-12/docs/town-amendments.xlsx). The code side of the same
 * change is src/lib/data/towns.ts and the /towns redirects in next.config.ts.
 *
 *   Renamed:  blouberg -> bloubergstrand, mothibastad -> mathibestad,
 *             epumalanga -> mpumalanga (stays in KwaZulu-Natal),
 *             lochie -> lochiel, kurland-estate -> kurland
 *   Province: braunschweig -> Eastern Cape, mabopane -> Gauteng,
 *             matatiele -> Eastern Cape, kudube -> Gauteng
 *   Removed:  bhongweni, botha-ah, middelvlei-ah, millside (all Gauteng)
 *   Bosbokrand is deliberately unchanged (client decision).
 *
 * The script works in two phases:
 *
 *   --phase=towns       (a) copy towns/{oldSlug} to towns/{newSlug} for each
 *                           renamed town, with the new name/slug/provinceSlug.
 *                           The old doc stays as a backup and is never deleted.
 *                           A target doc that already exists is never overwritten.
 *                       (b) set provinceSlug on the four province-only towns.
 *                           Removed towns' docs (towns/millside) stay as orphans.
 *
 *   --phase=references  (c) listings, events and submissions: townSlug (or any
 *                           top-level field equal to an old slug) -> new slug,
 *                           and an attraction/sight `location` equal to an old
 *                           town name -> new name. Anything in a REMOVED town is
 *                           left untouched and printed so the admin can reassign
 *                           it by hand.
 *                       (d) saved trips (users/{uid}/trips and the legacy root
 *                           trips): old slugs in towns[] -> new slugs. A removed
 *                           town's entry is dropped, together with any sight,
 *                           accommodation or service provider selected in that
 *                           town. A trip is never deleted and a town is never
 *                           swapped for a different town.
 *
 * RELEASE ORDER
 *   1. npx tsx scripts/migrate-town-amendments.ts --apply --phase=towns
 *   2. Deploy the code (towns.ts + redirects).
 *   3. npx tsx scripts/migrate-town-amendments.ts --apply --phase=references
 *
 * Without --apply the script is a dry run (the default): it reads everything and
 * prints every change it would make, for both phases or only the one given with
 * --phase. --apply needs --phase, so the two halves can't be applied together.
 *
 * Usage:
 *   npx tsx scripts/migrate-town-amendments.ts                          (dry run, both phases)
 *   npx tsx scripts/migrate-town-amendments.ts --phase=towns            (dry run, phase 1)
 *   npx tsx scripts/migrate-town-amendments.ts --apply --phase=towns
 *   npx tsx scripts/migrate-town-amendments.ts --apply --phase=references
 *
 * Against the emulator:
 *   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 GCLOUD_PROJECT=demo-tsa npx tsx scripts/migrate-town-amendments.ts
 *
 * Requires: service-account.json in the project root (git-ignored), or
 * Application Default Credentials - same as the other scripts.
 */
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';
import { sights as staticSights } from '../src/lib/data/sights';

type Phase = 'towns' | 'references';

const RENAMED = [
  { from: 'blouberg', fromName: 'Blouberg', to: 'bloubergstrand', toName: 'Bloubergstrand', provinceSlug: 'western-cape' },
  { from: 'mothibastad', fromName: 'Mothibastad', to: 'mathibestad', toName: 'Mathibestad', provinceSlug: 'north-west' },
  { from: 'epumalanga', fromName: 'Epumalanga', to: 'mpumalanga', toName: 'Mpumalanga', provinceSlug: 'kwazulu-natal' },
  { from: 'lochie', fromName: 'Lochie', to: 'lochiel', toName: 'Lochiel', provinceSlug: 'mpumalanga' },
  { from: 'kurland-estate', fromName: 'Kurland Estate', to: 'kurland', toName: 'Kurland', provinceSlug: 'western-cape' },
];
const PROVINCE_CHANGES = [
  { slug: 'braunschweig', from: 'mpumalanga', to: 'eastern-cape' },
  { slug: 'mabopane', from: 'north-west', to: 'gauteng' },
  { slug: 'matatiele', from: 'kwazulu-natal', to: 'eastern-cape' },
  { slug: 'kudube', from: 'limpopo', to: 'gauteng' },
];
const REMOVED = [
  { slug: 'bhongweni', name: 'Bhongweni' },
  { slug: 'botha-ah', name: 'Botha AH' },
  { slug: 'middelvlei-ah', name: 'Middelvlei AH' },
  { slug: 'millside', name: 'Millside' },
];

/** Collections whose docs point at a town: by slug (townSlug) or, for sights, by name (location). */
const REFERENCE_COLLECTIONS = [
  'accommodations',
  'service_providers',
  'restaurants',
  'attractions',
  'listings',
  'events',
  'sights',
  'accommodations_submissions',
  'service_providers_submissions',
  'restaurants_submissions',
  'attractions_submissions',
];
/** Where a trip's selections come from, so a selection can be traced to its town. */
const SELECTION_SOURCES: Record<string, string[]> = {
  accommodationIds: ['accommodations'],
  serviceProviderIds: ['service_providers'],
  sightIds: ['attractions', 'sights'],
};

const slugRename = new Map(RENAMED.map((r) => [r.from, r.to]));
const nameRename = new Map(RENAMED.map((r) => [r.fromName, r.toName]));
const removedBySlug = new Map(REMOVED.map((r) => [r.slug, r]));
const removedByName = new Map(REMOVED.map((r) => [r.name, r]));

function parseArgs() {
  const apply = process.argv.includes('--apply');
  const phaseArg = process.argv.find((a) => a.startsWith('--phase='))?.split('=')[1];
  if (phaseArg && phaseArg !== 'towns' && phaseArg !== 'references') {
    console.error(`Unknown --phase "${phaseArg}". Use --phase=towns or --phase=references.`);
    process.exit(1);
  }
  if (apply && !phaseArg) {
    console.error('--apply needs --phase=towns or --phase=references (see RELEASE ORDER in the header).');
    process.exit(1);
  }
  const phases: Phase[] = phaseArg ? [phaseArg as Phase] : ['towns', 'references'];
  return { apply, phases };
}

function initAdmin() {
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'demo-tsa' });
    console.log(`Using the Firestore emulator at ${process.env.FIRESTORE_EMULATOR_HOST}`);
    return;
  }
  const serviceAccountPath = path.join(process.cwd(), 'service-account.json');
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    console.log(`Loaded credentials for project: ${serviceAccount.project_id || 'unknown'}`);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } else {
    console.log('No service-account.json found; using Application Default Credentials.');
    admin.initializeApp();
  }
}

/** Collects writes during the run; commits them only with --apply. */
class Writes {
  private ops: Array<{ ref: admin.firestore.DocumentReference; data: admin.firestore.DocumentData; merge: boolean }> = [];
  constructor(private db: admin.firestore.Firestore) {}
  set(ref: admin.firestore.DocumentReference, data: admin.firestore.DocumentData) {
    this.ops.push({ ref, data, merge: false });
  }
  update(ref: admin.firestore.DocumentReference, data: admin.firestore.DocumentData) {
    this.ops.push({ ref, data, merge: true });
  }
  get count() {
    return this.ops.length;
  }
  async commit() {
    for (let i = 0; i < this.ops.length; i += 400) {
      const batch = this.db.batch();
      for (const op of this.ops.slice(i, i + 400)) {
        if (op.merge) batch.update(op.ref, op.data);
        else batch.create(op.ref, op.data); // create() fails rather than overwrite
      }
      await batch.commit();
    }
  }
}

// ---------------------------------------------------------------------------
// Phase 1: towns/{slug} docs
// ---------------------------------------------------------------------------
async function phaseTowns(db: admin.firestore.Firestore, writes: Writes) {
  console.log('\n=== Phase "towns" ===');

  console.log('\n(a) Copy renamed towns to their new slug (old doc kept as a backup)');
  for (const r of RENAMED) {
    const [oldSnap, newSnap] = await Promise.all([
      db.collection('towns').doc(r.from).get(),
      db.collection('towns').doc(r.to).get(),
    ]);
    if (newSnap.exists) {
      console.log(`  SKIP   towns/${r.to} already exists; not overwritten`);
      continue;
    }
    if (!oldSnap.exists) {
      console.log(`  NONE   towns/${r.from} has no content doc; nothing to copy`);
      continue;
    }
    const data = { ...oldSnap.data(), slug: r.to, name: r.toName, provinceSlug: r.provinceSlug };
    const fields = Object.keys(data).sort().join(', ');
    console.log(`  COPY   towns/${r.from} -> towns/${r.to}  name="${r.toName}" provinceSlug=${r.provinceSlug}`);
    console.log(`         fields: ${fields}`);
    writes.set(db.collection('towns').doc(r.to), data);
  }

  console.log('\n(b) Province changes');
  for (const p of PROVINCE_CHANGES) {
    const snap = await db.collection('towns').doc(p.slug).get();
    if (!snap.exists) {
      console.log(`  NONE   towns/${p.slug} has no content doc; the province comes from towns.ts`);
      continue;
    }
    const current = snap.get('provinceSlug');
    if (current === p.to) {
      console.log(`  OK     towns/${p.slug} provinceSlug is already ${p.to}`);
      continue;
    }
    console.log(`  UPDATE towns/${p.slug} provinceSlug: ${current ?? '(not set)'} -> ${p.to}`);
    writes.update(snap.ref, { provinceSlug: p.to });
  }

  console.log('\n    Removed towns: content docs are left in place as orphan backups');
  for (const r of REMOVED) {
    const snap = await db.collection('towns').doc(r.slug).get();
    console.log(`  KEEP   towns/${r.slug}${snap.exists ? ' (exists, untouched)' : ' (no doc)'}`);
  }
}

// ---------------------------------------------------------------------------
// Phase 2: references in listings/submissions and saved trips
// ---------------------------------------------------------------------------
async function phaseReferences(db: admin.firestore.Firestore, writes: Writes) {
  console.log('\n=== Phase "references" ===');

  // id -> removed town slug, per collection, so trip selections can be traced.
  const inRemovedTown = new Map<string, string>();
  const manualReassign: string[] = [];

  console.log('\n(c) Listings, events, sights and submissions');
  for (const name of REFERENCE_COLLECTIONS) {
    const snap = await db.collection(name).get();
    let changed = 0;
    for (const doc of snap.docs) {
      const data = doc.data();
      const update: Record<string, string> = {};
      let removedTown: { slug: string; name: string } | undefined;

      for (const [field, value] of Object.entries(data)) {
        if (typeof value !== 'string') continue;
        if (slugRename.has(value)) update[field] = slugRename.get(value)!;
        if (removedBySlug.has(value)) removedTown = removedBySlug.get(value);
      }
      if (typeof data.location === 'string') {
        if (nameRename.has(data.location)) update.location = nameRename.get(data.location)!;
        if (removedByName.has(data.location)) removedTown = removedByName.get(data.location);
      }

      const label = data.name ?? data.title ?? data.businessName ?? '(no name)';
      if (removedTown) {
        inRemovedTown.set(`${name}/${doc.id}`, removedTown.slug);
        manualReassign.push(`  ${name.padEnd(30)} ${doc.id.padEnd(22)} "${label}"  old town: ${removedTown.name} (${removedTown.slug})`);
      }
      if (Object.keys(update).length) {
        changed++;
        const diff = Object.entries(update).map(([f, v]) => `${f}: ${data[f]} -> ${v}`).join(', ');
        console.log(`  UPDATE ${name}/${doc.id}  "${label}"  ${diff}`);
        writes.update(doc.ref, update);
      }
    }
    console.log(`  [${name}] ${snap.size} docs scanned, ${changed} to update`);
  }

  // Static sights live in code, not Firestore; trace their slugs too.
  for (const s of staticSights) {
    const removed = removedByName.get(s.location);
    if (removed) inRemovedTown.set(`static/${s.slug}`, removed.slug);
  }

  console.log('\n    In a REMOVED town: not changed. Reassign these by hand in /admin:');
  if (manualReassign.length === 0) console.log('  (none)');
  manualReassign.forEach((l) => console.log(l));

  console.log('\n(d) Saved trips');
  const trips = await db.collectionGroup('trips').get();
  let changedTrips = 0;
  for (const doc of trips.docs) {
    const data = doc.data();
    const update: Record<string, unknown> = {};
    const notes: string[] = [];

    if (Array.isArray(data.towns)) {
      const seen = new Set<string>();
      const next: Array<Record<string, unknown>> = [];
      let townsChanged = false;
      for (const entry of data.towns) {
        const slug = entry?.slug;
        if (typeof slug === 'string' && removedBySlug.has(slug)) {
          notes.push(`removed town ${slug}`);
          townsChanged = true;
          continue;
        }
        const newSlug = typeof slug === 'string' ? slugRename.get(slug) : undefined;
        const finalSlug = newSlug ?? slug;
        if (newSlug) {
          notes.push(`town ${slug} -> ${newSlug}`);
          townsChanged = true;
        }
        if (typeof finalSlug === 'string' && seen.has(finalSlug)) {
          notes.push(`dropped duplicate ${finalSlug}`);
          townsChanged = true;
          continue;
        }
        if (typeof finalSlug === 'string') seen.add(finalSlug);
        next.push(newSlug ? { ...entry, slug: newSlug } : entry);
      }
      if (townsChanged) update.towns = next;
    }

    for (const [field, sources] of Object.entries(SELECTION_SOURCES)) {
      if (!Array.isArray(data[field])) continue;
      const kept = data[field].filter((id: string) => {
        const town =
          sources.map((c) => inRemovedTown.get(`${c}/${id}`)).find(Boolean) ??
          (field === 'sightIds' ? inRemovedTown.get(`static/${id}`) : undefined);
        if (town) notes.push(`removed ${field} ${id} (in ${town})`);
        return !town;
      });
      if (kept.length !== data[field].length) update[field] = kept;
    }

    if (Object.keys(update).length) {
      changedTrips++;
      // Path holds the uid only; no names or emails are printed.
      console.log(`  UPDATE ${doc.ref.path}  ${notes.join('; ')}`);
      writes.update(doc.ref, update);
    }
  }
  console.log(`  ${trips.size} trips scanned, ${changedTrips} to update`);
}

async function main() {
  const { apply, phases } = parseArgs();
  console.log(apply ? `APPLY: phase ${phases.join(', ')}` : `DRY RUN (nothing is written): phase ${phases.join(' + ')}`);
  initAdmin();
  const db = admin.firestore();
  const writes = new Writes(db);

  if (phases.includes('towns')) await phaseTowns(db, writes);
  if (phases.includes('references')) await phaseReferences(db, writes);

  console.log(`\n${writes.count} write(s) ${apply ? 'to apply' : 'would be made'}.`);
  if (apply && writes.count) {
    await writes.commit();
    console.log('Done.');
  } else if (!apply) {
    console.log('Dry run: nothing was written. See RELEASE ORDER in the header before using --apply.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
