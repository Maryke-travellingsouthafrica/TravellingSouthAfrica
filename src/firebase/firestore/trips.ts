'use client';
import {
  addDoc,
  arrayRemove,
  collection,
  doc,
  Firestore,
  type DocumentData,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';
import type { SelectionField } from '@/lib/trip-selections';

export interface TripTown {
  slug: string;
  notes?: string;
}

export interface TripData {
  name: string;
  userId: string;
  towns?: TripTown[];
  sightIds?: string[];
  accommodationIds?: string[];
  serviceProviderIds?: string[];
  /** Added December 2026; older trips don't have it, so read it as `eventIds ?? []`. */
  eventIds?: string[];
  createdAt?: any;
}

export function createTrip(firestore: Firestore, tripData: Omit<TripData, 'createdAt'>) {
  const tripsCollection = collection(firestore, `users/${tripData.userId}/trips`);
  const dataWithTimestamp = {
    towns: [],
    sightIds: [],
    accommodationIds: [],
    serviceProviderIds: [],
    eventIds: [],
    ...tripData,
    createdAt: serverTimestamp(),
  };

  addDoc(tripsCollection, dataWithTimestamp).catch(async (serverError) => {
    const permissionError = new FirestorePermissionError({
      path: tripsCollection.path,
      operation: 'create',
      requestResourceData: dataWithTimestamp,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}

export function updateTripTowns(
  firestore: Firestore,
  userId: string,
  tripId: string,
  towns: TripTown[]
) {
  const tripDocRef = doc(firestore, `users/${userId}/trips`, tripId);
  const payload = { towns };

  updateDoc(tripDocRef, payload).catch(async (serverError) => {
    const permissionError = new FirestorePermissionError({
      path: tripDocRef.path,
      operation: 'update',
      requestResourceData: payload,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}


export function updateTripItems(
  firestore: Firestore,
  userId: string,
  tripId: string,
  itemType: SelectionField,
  itemIds: string[]
) {
  const tripDocRef = doc(firestore, `users/${userId}/trips`, tripId);
  const payload = { [itemType]: itemIds };

  updateDoc(tripDocRef, payload).catch(async (serverError) => {
    const permissionError = new FirestorePermissionError({
      path: tripDocRef.path,
      operation: 'update',
      requestResourceData: payload,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}

/**
 * Removes towns from a trip together with the selections that belong to them, in ONE
 * update: `towns` becomes `remainingTowns`, and each id in `removedSelections` is taken out
 * of its array with arrayRemove (so a selection added at the same moment isn't lost).
 * Work out the ids with selectionsToRemove from src/lib/trip-selections.ts.
 */
export function removeTownsFromTrip(
  firestore: Firestore,
  userId: string,
  tripId: string,
  remainingTowns: TripTown[],
  removedSelections: Partial<Record<SelectionField, string[]>>
) {
  const tripDocRef = doc(firestore, `users/${userId}/trips`, tripId);
  const payload: DocumentData = { towns: remainingTowns };
  for (const [field, ids] of Object.entries(removedSelections)) {
    if (ids && ids.length > 0) payload[field] = arrayRemove(...ids);
  }

  return updateDoc(tripDocRef, payload).catch((serverError) => {
    const permissionError = new FirestorePermissionError({
      path: tripDocRef.path,
      operation: 'update',
      requestResourceData: payload,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError;
  });
}
