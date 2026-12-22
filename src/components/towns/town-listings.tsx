'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { AccommodationGrid } from '@/components/accommodations/accommodation-grid';
import { ServiceProviderCard } from '@/components/service-providers/service-provider-listings';
import { Translatable } from '@/components/translatable';
import { ListingPromoCard } from '@/components/towns/listing-promo-card';
import { EventCard, type EventCardData } from '@/components/events/event-card';
import { getEventEndDayPassed, getEventStart } from '@/lib/events';

/**
 * Upcoming and ongoing events, soonest first. Filtered and sorted here rather than
 * in the query, so the query is a single equality filter and needs no composite index.
 */
function upcomingSoonestFirst(events: EventCardData[], now = new Date()) {
  return events
    .filter((event) => !getEventEndDayPassed(event, now))
    .sort((a, b) => (getEventStart(a)?.getTime() ?? Infinity) - (getEventStart(b)?.getTime() ?? Infinity));
}

export function TownListings({ townSlug, townName }: { townSlug: string; townName: string }) {
  const firestore = useFirestore();
  const [accommodations, setAccommodations] = useState<any[]>([]);
  const [serviceProviders, setServiceProviders] = useState<any[]>([]);
  const [events, setEvents] = useState<EventCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!firestore) return;
    let cancelled = false;

    async function load() {
      try {
        const [accSnap, spSnap, eventDocs] = await Promise.all([
          getDocs(query(collection(firestore, 'accommodations'), where('townSlug', '==', townSlug))),
          getDocs(query(collection(firestore, 'service_providers'), where('townSlug', '==', townSlug))),
          // Its own catch, so an events error never hides the listings.
          getDocs(query(collection(firestore, 'events'), where('townSlug', '==', townSlug)))
            .then((snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }) as EventCardData))
            .catch((error) => {
              console.error('Error fetching town events:', error);
              return [] as EventCardData[];
            }),
        ]);
        if (cancelled) return;
        setAccommodations(accSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setServiceProviders(spSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setEvents(upcomingSoonestFirst(eventDocs));
      } catch (error) {
        console.error('Error fetching town listings:', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [firestore, townSlug]);

  return (
    <div className="mt-12 border-t pt-8">
      <h2 className="font-headline text-2xl font-bold mb-4">
        <Translatable text="Accommodation, Services & Events" />
      </h2>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <Tabs defaultValue="accommodation">
          <TabsList>
            <TabsTrigger value="accommodation">
              <Translatable text="Accommodation" />
            </TabsTrigger>
            <TabsTrigger value="services">
              <Translatable text="Service Providers" />
            </TabsTrigger>
            <TabsTrigger value="events">
              <Translatable text="Events" />
            </TabsTrigger>
          </TabsList>

          <TabsContent value="accommodation" className="mt-6">
            {accommodations.length > 0 ? (
              <>
                <AccommodationGrid listings={accommodations} />
                <div className="mt-6">
                  <Button asChild variant="outline">
                    <Link href={`/accommodations?town=${encodeURIComponent(townSlug)}`}>
                      <Translatable text={`View all accommodation in ${townName}`} />
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <ListingPromoCard />
              </div>
            )}
          </TabsContent>

          <TabsContent value="services" className="mt-6">
            {serviceProviders.length > 0 ? (
              <div className="grid gap-8 md:grid-cols-2">
                {serviceProviders.map((listing) => (
                  <ServiceProviderCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="grid gap-8 md:grid-cols-2">
                <ListingPromoCard />
              </div>
            )}
          </TabsContent>

          <TabsContent value="events" className="mt-6">
            {events.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                {events.map((event) => (
                  <EventCard key={event.id} event={event} headingLevel="h3" />
                ))}
              </div>
            ) : (
              <div className="rounded-lg border p-8 text-center">
                <CalendarDays className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
                <p className="font-semibold">
                  <Translatable text={`No upcoming events in ${townName} right now`} />
                </p>
                <Button asChild variant="outline" className="mt-4">
                  <Link href="/events">
                    <Translatable text="See all upcoming events" />
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
