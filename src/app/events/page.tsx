import { PageBanner } from '@/components/page-banner';
import { BANNERS } from '@/lib/banners';
import { Translatable } from '@/components/translatable';
import { Card } from '@/components/ui/card';
import { CalendarDays } from 'lucide-react';
import type { Metadata } from 'next';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import { towns } from '@/lib/data/towns';
import { getEventStart } from '@/lib/events';
import { EventCard, type EventCardData } from '@/components/events/event-card';
import { SITE_URL, pageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

const siteUrl = SITE_URL;

type EventItem = EventCardData;

export const metadata: Metadata = pageMetadata({
  title: 'Events in South Africa',
  description:
    'See what\'s on around South Africa: festivals, markets and local events to fit into your trip.',
  path: '/events',
});

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${siteUrl}/`,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Upcoming Events',
      item: `${siteUrl}/events`,
    },
  ],
};

async function getUpcomingEvents(): Promise<EventItem[]> {
  try {
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    const firestore = getFirestore(app);
    const eventsRef = collection(firestore, 'events');

    // Anything whose end date is still ahead of us is live; events drop off the
    // listing on their own the moment endDate passes, with no cron job.
    // Firestore requires the inequality field to lead the ordering, so the list
    // is re-sorted by start date below.
    const q = query(
      eventsRef,
      where('endDate', '>=', Timestamp.now()),
      orderBy('endDate', 'asc'),
      orderBy('startDate', 'asc')
    );
    const snapshot = await getDocs(q);

    const events = snapshot.docs.map((doc) => {
      const data = doc.data();
      const plainObject = JSON.parse(JSON.stringify(data));
      return { id: doc.id, ...plainObject } as EventItem;
    });

    return events.sort(
      (a, b) => (getEventStart(a)?.getTime() ?? Infinity) - (getEventStart(b)?.getTime() ?? Infinity)
    );
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    return [];
  }
}

export default async function EventsPage() {
  const events = await getUpcomingEvents();
  const townNameMap = new Map(towns.map((t) => [t.slug, t.name]));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <PageBanner banner={BANNERS.events} />

      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          {events.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  townName={event.townSlug ? townNameMap.get(event.townSlug) || event.townSlug : null}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 max-w-lg mx-auto">
              <Card>
                <div className="p-10">
                  <CalendarDays className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold">
                    <Translatable text="No Upcoming Events" />
                  </h3>
                  <p className="text-lg text-muted-foreground mt-2">
                    <Translatable text="There's nothing on the calendar right now — check back soon!" />
                  </p>
                </div>
              </Card>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
