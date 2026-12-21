/**
 * READ-ONLY report for the December 2026 town amendments (brief section 5).
 *
 * Lists every Firestore document that references one of the amended towns,
 * by slug or by name, so we can see what a rename/removal would touch before
 * anything is migrated. This script never writes: it only calls get().
 *
 * What it scans:
 *   - towns/{slug}               does a content doc exist for each old/new slug
 *   - public listings            accommodations, service_providers, restaurants,
 *                                attractions, listings, events, sights, blogPosts
 *   - submissions                *_submissions
 *   - saved trips                every `trips` collection (users/{uid}/trips and
 *                                the legacy root trips), via collectionGroup:
 *                                towns[].slug, plus sight/accommodation/provider
 *                                ids that point at listings in a removed town
 *
 * Usage:
 *   npx tsx scripts/report-town-references.ts
 *
 * Against the emulator instead of production:
 *   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 GCLOUD_PROJECT=demo-tsa npx tsx scripts/report-town-references.ts
 *
 * Requires: service-account.json in the project root (git-ignored), or
 * Application Default Credentials - same as the other scripts.
 */
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';

type Action = 'remove' | 'rename' | 'province' | 'none';
interface Amendment {
  slug: string;
  name: string;
  action: Action;
  newSlug?: string;
}

// Same list as scripts/migrate-town-amendments.ts. Bosbokrand is listed only so
// the report shows its references; the client decided not to change it.
const AMENDMENTS: Amendment[] = [
  { slug: 'bhongweni', name: 'Bhongweni', action: 'remove' },
  { slug: 'botha-ah', name: 'Botha AH', action: 'remove' },
  { slug: 'middelvlei-ah', name: 'Middelvlei AH', action: 'remove' },
  { slug: 'millside', name: 'Millside', action: 'remove' },
  { slug: 'blouberg', name: 'Blouberg', action: 'rename', newSlug: 'bloubergstrand' },
  { slug: 'mothibastad', name: 'Mothibastad', action: 'rename', newSlug: 'mathibestad' },
  { slug: 'epumalanga', name: 'Epumalanga', action: 'rename', newSlug: 'mpumalanga' },
  { slug: 'lochie', name: 'Lochie', action: 'rename', newSlug: 'lochiel' },
  { slug: 'kurland-estate', name: 'Kurland Estate', action: 'rename', newSlug: 'kurland' },
  { slug: 'braunschweig', name: 'Braunschweig', action: 'province' },
  { slug: 'mabopane', name: 'Mabopane', action: 'province' },
  { slug: 'matatiele', name: 'Matatiele', action: 'province' },
  { slug: 'kudube', name: 'Kudube', action: 'province' },
  { slug: 'bosbokrand', name: 'Bosbokrand', action: 'none' },
];

const LISTING_COLLECTIONS = [
  'accommodations',
  'service_providers',
  'restaurants',
  'attractions',
  'listings',
  'events',
  'sights',
  'blogPosts',
];
const SUBMISSION_COLLECTIONS = [
  'accommodations_submissions',
  'service_providers_submissions',
  'restaurants_submissions',
  'attractions_submissions',
];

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

/** Every string value in a document, with its field path. */
function strings(value: unknown, at = ''): Array<[string, string]> {
  if (typeof value === 'string') return [[at, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${at}[${i}]`));
  if (value && typeof value === 'object' && !(value instanceof admin.firestore.Timestamp)) {
    return Object.entries(value).flatMap(([k, v]) => strings(v, at ? `${at}.${k}` : k));
  }
  return [];
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Which amended towns a document references, and where. */
function findRefs(data: admin.firestore.DocumentData) {
  const hits: Array<{ town: Amendment; field: string; how: 'slug' | 'name'; text: string }> = [];
  for (const [field, text] of strings(data)) {
    for (const town of AMENDMENTS) {
      if (text === town.slug) {
        hits.push({ town, field, how: 'slug', text });
      } else if (new RegExp(`\\b${escapeRegExp(town.name)}\\b`, 'i').test(text)) {
        const m = text.match(new RegExp(`.{0,40}\\b${escapeRegExp(town.name)}\\b.{0,30}`, 'is'));
        hits.push({ town, field, how: 'name', text: (m?.[0] ?? text).replace(/\s+/g, ' ') });
      }
    }
  }
  return hits;
}

async function main() {
  initAdmin();
  const db = admin.firestore();
  const removedSlugs = new Set(AMENDMENTS.filter((t) => t.action === 'remove').map((t) => t.slug));
  const flagged: string[] = [];

  console.log('\n=== towns/{slug} content docs ===');
  for (const town of AMENDMENTS) {
    const snap = await db.collection('towns').doc(town.slug).get();
    const fields = snap.exists ? Object.keys(snap.data() ?? {}).length : 0;
    let line = `${town.action.padEnd(8)} ${town.slug.padEnd(16)} ${snap.exists ? `doc exists (${fields} fields)` : 'no doc'}`;
    if (town.newSlug) {
      const target = await db.collection('towns').doc(town.newSlug).get();
      line += `   -> ${town.newSlug}: ${target.exists ? 'ALREADY EXISTS' : 'free'}`;
    }
    console.log(line);
    if (town.action === 'remove' && snap.exists) flagged.push(`towns/${town.slug} (content doc for a removed town)`);
  }

  // Listings in removed towns, so trips that selected them can be flagged too.
  const listingsInRemovedTowns = new Map<string, string>(); // doc id -> town slug

  for (const group of [
    { title: 'Public listings, events, sights, blog', names: LISTING_COLLECTIONS },
    { title: 'Submissions', names: SUBMISSION_COLLECTIONS },
  ]) {
    console.log(`\n=== ${group.title} ===`);
    for (const name of group.names) {
      const snap = await db.collection(name).get();
      const lines: string[] = [];
      for (const doc of snap.docs) {
        const data = doc.data();
        for (const hit of findRefs(data)) {
          lines.push(
            `  ${doc.id}  ${hit.field}  [${hit.how}: ${hit.town.slug}]  status=${data.status ?? '-'}  "${hit.text}"`
          );
          if (hit.how === 'slug' && removedSlugs.has(hit.town.slug)) {
            listingsInRemovedTowns.set(doc.id, hit.town.slug);
            flagged.push(`${name}/${doc.id} (${hit.field} = ${hit.town.slug})`);
          }
        }
      }
      console.log(`[${name}] ${snap.size} docs, ${lines.length} reference(s)`);
      lines.forEach((l) => console.log(l));
    }
  }

  console.log('\n=== Saved trips (collectionGroup "trips") ===');
  const trips = await db.collectionGroup('trips').get();
  let tripRefs = 0;
  for (const doc of trips.docs) {
    const data = doc.data();
    const towns: Array<{ slug?: string }> = Array.isArray(data.towns) ? data.towns : [];
    const townHits = towns
      .map((t) => t?.slug)
      .filter((s): s is string => !!s && AMENDMENTS.some((a) => a.slug === s && a.action !== 'none'));
    const selected = ['sightIds', 'accommodationIds', 'serviceProviderIds'].flatMap((k) =>
      (Array.isArray(data[k]) ? data[k] : []).filter((id: string) => listingsInRemovedTowns.has(id)).map((id: string) => `${k}:${id}`)
    );
    if (townHits.length === 0 && selected.length === 0) continue;
    tripRefs++;
    console.log(`  ${doc.ref.path}  "${data.name ?? ''}"  towns=[${townHits.join(', ')}]  selections=[${selected.join(', ')}]`);
    if (townHits.some((s) => removedSlugs.has(s)) || selected.length) flagged.push(`${doc.ref.path} (saved trip)`);
  }
  console.log(`${trips.size} trips scanned, ${tripRefs} reference an amended town`);

  console.log('\n=== Removed towns with data attached ===');
  if (flagged.length === 0) console.log('None.');
  flagged.forEach((f) => console.log(`  - ${f}`));
  console.log('\nRead-only: nothing was written.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
