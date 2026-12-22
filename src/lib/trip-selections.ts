import {
  collection,
  documentId,
  getDocs,
  query,
  where,
  type Firestore,
  type QueryConstraint,
} from 'firebase/firestore';
import { sights } from '@/lib/data/sights';
import { towns } from '@/lib/data/towns';

/**
 * The things a trip can have selected, and how each one is tied to a town. When a town
 * leaves a trip, every selection that belongs to it leaves too (removeTownsFromTrip), and
 * selections whose town is no longer in the trip are never shown or printed.
 *
 * To add a type, give it a field on the trip doc and an entry here.
 */
export const TRIP_SELECTIONS = {
  accommodationIds: {
    collection: 'accommodations',
    townSlugField: 'townSlug',
    label: ['accommodation', 'accommodations'],
  },
  serviceProviderIds: {
    collection: 'service_providers',
    townSlugField: 'townSlug',
    label: ['service provider', 'service providers'],
  },
  // Sights are the static list in src/lib/data/sights.ts (id = slug, town by NAME in
  // `location`) plus the Firestore `attractions` (doc id, `townSlug` and/or `location`).
  sightIds: {
    collection: 'attractions',
    townSlugField: 'townSlug',
    townNameField: 'location',
    label: ['sight', 'sights'],
  },
  // Events have an optional townSlug; only events with one can be found for a trip.
  eventIds: {
    collection: 'events',
    townSlugField: 'townSlug',
    label: ['event', 'events'],
  },
} as const satisfies Record<string, SelectionType>;

interface SelectionType {
  collection: string;
  townSlugField: string;
  townNameField?: string;
  label: readonly [string, string];
}

export type SelectionField = keyof typeof TRIP_SELECTIONS;
export const SELECTION_FIELDS = Object.keys(TRIP_SELECTIONS) as SelectionField[];

/** Firestore's limit on the number of values in an `in` filter. */
const IN_LIMIT = 10;

export function chunk<T>(items: T[], size = IN_LIMIT): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Runs one `field in [...]` query per 10 values and merges the results, de-duplicated by id. */
export async function queryInChunks(
  firestore: Firestore,
  collectionName: string,
  field: string | ReturnType<typeof documentId>,
  values: string[],
  ...constraints: QueryConstraint[]
): Promise<Array<{ id: string; [key: string]: any }>> {
  const unique = Array.from(new Set(values.filter(Boolean)));
  if (unique.length === 0) return [];
  const ref = collection(firestore, collectionName);
  const snapshots = await Promise.all(
    chunk(unique).map((part) => getDocs(query(ref, ...constraints, where(field as any, 'in', part))))
  );
  const byId = new Map<string, { id: string; [key: string]: any }>();
  for (const snap of snapshots) for (const d of snap.docs) byId.set(d.id, { id: d.id, ...d.data() });
  return Array.from(byId.values());
}

/** Docs by id, in chunks of 10. Ids with no doc are simply missing from the result. */
export function getDocsByIds(firestore: Firestore, collectionName: string, ids: string[]) {
  return queryInChunks(firestore, collectionName, documentId(), ids);
}

const slugsByTownName = towns.reduce((map, t) => {
  const key = t.name.toLowerCase();
  map.set(key, [...(map.get(key) ?? []), t.slug]);
  return map;
}, new Map<string, string[]>());

/**
 * The town(s) an item can belong to. A slug is exact. A town NAME can match more than one
 * town (two Heidelbergs), so it gives every town with that name. Empty when unknown.
 */
export function itemTownSlugs(field: SelectionField, item: Record<string, any>): string[] {
  const type: SelectionType = TRIP_SELECTIONS[field];
  const slug = item[type.townSlugField];
  if (typeof slug === 'string' && slug) return [slug];
  const name = type.townNameField ? item[type.townNameField] : undefined;
  if (typeof name === 'string' && name) return slugsByTownName.get(name.trim().toLowerCase()) ?? [];
  return [];
}

export interface SelectedItem {
  id: string;
  /** Candidate towns; see itemTownSlugs. */
  townSlugs: string[];
  data: Record<string, any>;
}

export type SelectedItems = Record<SelectionField, SelectedItem[]>;

interface TripSelectionsLike {
  towns?: Array<{ slug: string }>;
  [field: string]: unknown;
}

function idsOf(trip: TripSelectionsLike, field: SelectionField): string[] {
  const value = trip[field];
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
}

/**
 * Loads every item the trip has selected, in the trip's order, with the town(s) each belongs
 * to. Static sights come from code; everything else is read by id, 10 at a time.
 */
export async function fetchSelectedItems(firestore: Firestore, trip: TripSelectionsLike): Promise<SelectedItems> {
  const entries = await Promise.all(
    SELECTION_FIELDS.map(async (field) => {
      const ids = idsOf(trip, field);
      const found = new Map<string, Record<string, any>>();
      if (field === 'sightIds') {
        for (const s of sights) if (ids.includes(s.slug)) found.set(s.slug, { ...s, id: s.slug });
      }
      const docs = await getDocsByIds(firestore, TRIP_SELECTIONS[field].collection, ids.filter((id) => !found.has(id)));
      for (const d of docs) found.set(d.id, d);
      const items = ids
        .filter((id) => found.has(id))
        .map((id) => ({ id, data: found.get(id)!, townSlugs: itemTownSlugs(field, found.get(id)!) }));
      return [field, items] as const;
    })
  );
  return Object.fromEntries(entries) as SelectedItems;
}

/**
 * Whether an item belongs to a town that is still in the trip. An item whose town can't be
 * worked out is kept: we only drop what we know belongs elsewhere.
 */
export function isInTrip(item: Pick<SelectedItem, 'townSlugs'>, tripTownSlugs: Set<string>) {
  return item.townSlugs.length === 0 || item.townSlugs.some((slug) => tripTownSlugs.has(slug));
}

/**
 * The selections to drop when `removedSlugs` leave the trip and `keptSlugs` stay. An item is
 * dropped only if it belongs to a removed town and to no town that stays.
 */
export function selectionsToRemove(
  items: SelectedItems,
  removedSlugs: string[],
  keptSlugs: string[]
): Record<SelectionField, SelectedItem[]> {
  const removed = new Set(removedSlugs);
  const kept = new Set(keptSlugs);
  return Object.fromEntries(
    SELECTION_FIELDS.map((field) => [
      field,
      (items[field] ?? []).filter(
        (item) => item.townSlugs.some((s) => removed.has(s)) && !item.townSlugs.some((s) => kept.has(s))
      ),
    ])
  ) as Record<SelectionField, SelectedItem[]>;
}

/** "1 accommodation, 2 sights" (empty string when there is nothing). */
export function describeSelections(counts: Partial<Record<SelectionField, number>>) {
  return SELECTION_FIELDS.filter((f) => (counts[f] ?? 0) > 0)
    .map((f) => {
      const n = counts[f]!;
      const [one, many] = TRIP_SELECTIONS[f].label;
      return `${n} ${n === 1 ? one : many}`;
    })
    .join(', ');
}
