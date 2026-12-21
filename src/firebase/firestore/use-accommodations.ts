'use client';

import { useState, useEffect } from 'react';
import { where, Firestore } from 'firebase/firestore';
import { queryInChunks } from '@/lib/trip-selections';

export interface AccommodationListing {
  id: string;
  name: string;
  townSlug: string;
  category?: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
  bookingSiteUrl?: string;
  imageUrls?: string[];
  physicalAddress?: string;
}

export function useAccommodationsForTowns(
  firestore: Firestore,
  townSlugs: string[]
) {
  const [accommodations, setAccommodations] = useState<AccommodationListing[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!townSlugs || townSlugs.length === 0) {
      setAccommodations([]);
      return;
    }

    const fetchAccommodations = async () => {
      setIsLoading(true);
      try {
        // 10 towns per query (Firestore's `in` limit), so every town in a long trip is covered.
        const results = (await queryInChunks(
          firestore, 'accommodations', 'townSlug', townSlugs, where('approved', '==', true)
        )) as AccommodationListing[];
        setAccommodations(results);
      } catch (error) {
        console.error('Error fetching accommodations:', error);
        setAccommodations([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAccommodations();
  }, [firestore, townSlugs.join(',')]);

  return { accommodations, isLoading };
}