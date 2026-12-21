"use client";

import { Translatable } from '@/components/translatable';
import { AccommodationSearchBar } from '@/components/accommodations/accommodation-search-bar';

export function AccommodationSearch() {
  return (
    <section className="relative py-8 md:py-12 text-white bg-cover bg-center" style={{ backgroundImage: "url('/Images/mountain.png')" }}>
      <div className="absolute inset-0 bg-black/40" />
      <div className="container relative mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold font-headline">
          <Translatable text="Find your next stay in South Africa" />
        </h2>
        <p className="mt-2 text-base text-neutral-200 max-w-3xl mx-auto">
          <Translatable text="Search deals on guesthouses, hotels, lodges, self-catering, B&Bs, and more from local owners..." />
        </p>

        <AccommodationSearchBar className="mt-8" />
      </div>
    </section>
  );
}
