'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Firestore } from 'firebase/firestore';
import { CalendarDays, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { Translatable } from '../translatable';
import { useToast } from '@/hooks/use-toast';
import { queryInChunks } from '@/lib/trip-selections';
import { formatEventDateRange, getEventEndDayPassed, getEventStart } from '@/lib/events';
import { getListingPath } from '@/lib/listing-links';
import { towns } from '@/lib/data/towns';
import type { EventCardData } from '@/components/events/event-card';

const townNames = new Map(towns.map((t) => [t.slug, t.name]));

/**
 * Upcoming and ongoing events in the trip's towns, to add to the trip like the other items.
 * Events are found by townSlug, 10 towns per query; past events are left out (getEventEndDayPassed,
 * SA time), so a past event still on an old trip is not listed or counted here.
 */
export function AvailableEvents({
  selectedTrip,
  firestore,
  onSave,
}: {
  selectedTrip: any;
  firestore: Firestore;
  onSave: (ids: string[]) => void;
}) {
  const { toast } = useToast();
  const [availableEvents, setAvailableEvents] = useState<EventCardData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(selectedTrip?.eventIds ?? []);
  const [showAll, setShowAll] = useState(false);

  const townSlugs: string[] = useMemo(() => selectedTrip?.towns?.map((t: any) => t.slug) || [], [selectedTrip]);

  useEffect(() => {
    setSelectedIds(selectedTrip?.eventIds ?? []);
  }, [selectedTrip?.id, selectedTrip?.eventIds]);

  useEffect(() => {
    if (townSlugs.length === 0) {
      setAvailableEvents([]);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    queryInChunks(firestore, 'events', 'townSlug', townSlugs)
      .then((docs) => {
        if (cancelled) return;
        const now = new Date();
        setAvailableEvents(
          (docs as EventCardData[])
            .filter((event) => !getEventEndDayPassed(event, now))
            .sort((a, b) => (getEventStart(a)?.getTime() ?? Infinity) - (getEventStart(b)?.getTime() ?? Infinity))
        );
      })
      .catch((error) => {
        console.error('Error fetching events:', error);
        if (!cancelled) toast({ variant: 'destructive', title: 'Error fetching events' });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firestore, townSlugs.join(','), toast]);

  const handleToggle = (id: string) => {
    const isSelected = selectedIds.includes(id);
    const newIds = isSelected ? selectedIds.filter((i) => i !== id) : [...selectedIds, id];
    setSelectedIds(newIds);
    onSave(newIds);
    toast({
      title: isSelected ? 'Event Removed' : 'Event Added',
      description: availableEvents.find((e) => e.id === id)?.title,
    });
  };

  const selectedCount = availableEvents.filter((e) => selectedIds.includes(e.id)).length;
  const displayedEvents = showAll ? availableEvents : availableEvents.slice(0, 4);

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-6 w-6 text-primary" />
          <CardTitle className="text-xl font-headline">
            <Translatable text="Events" />
          </CardTitle>
        </div>
        {availableEvents.length > 0 && (
          <span className="text-xs text-muted-foreground">{selectedCount} selected</span>
        )}
      </CardHeader>
      <CardContent>
        {isLoading && <p className="text-sm text-muted-foreground">Loading events...</p>}

        {!isLoading && townSlugs.length === 0 && (
          <p className="text-sm text-muted-foreground">
            <Translatable text="Add towns to your trip to see upcoming events." />
          </p>
        )}

        {!isLoading && townSlugs.length > 0 && availableEvents.length === 0 && (
          <div className="text-sm text-muted-foreground space-y-2">
            <p><Translatable text="No upcoming events in your selected towns right now." /></p>
            <Button asChild variant="outline" size="sm">
              <Link href="/events" target="_blank">See all upcoming events</Link>
            </Button>
          </div>
        )}

        {!isLoading && availableEvents.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {displayedEvents.map((event) => {
                const isSelected = selectedIds.includes(event.id);
                const dates = formatEventDateRange(event);
                const townName = event.townSlug ? townNames.get(event.townSlug) ?? event.townSlug : null;
                return (
                  <div
                    key={event.id}
                    className={`rounded-xl border overflow-hidden transition-all hover:shadow-md ${
                      isSelected ? 'border-primary ring-2 ring-primary/30' : 'hover:border-primary/40'
                    }`}
                  >
                    <div className="relative h-32 w-full bg-muted">
                      <ImageWithFallback src={event.imageUrl} alt={event.title} fill sizes="300px" className="object-cover" />
                    </div>
                    <div className="p-3 space-y-1.5">
                      <div className="flex items-start justify-between gap-1">
                        <p className="font-semibold text-sm">{event.title}</p>
                        {isSelected && (
                          <span className="shrink-0 text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full">✓</span>
                        )}
                      </div>
                      {dates && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" /> {dates}
                        </p>
                      )}
                      {townName && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {townName}
                        </p>
                      )}
                      {event.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{event.description}</p>
                      )}
                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          variant={isSelected ? 'default' : 'outline'}
                          className="flex-1 h-7 text-xs"
                          onClick={() => handleToggle(event.id)}
                        >
                          {isSelected ? 'Remove' : '+ Select'}
                        </Button>
                        <Button asChild size="sm" variant="ghost" className="h-7 text-xs px-2">
                          <Link href={getListingPath('event', { id: event.id, title: event.title })} target="_blank">
                            Details
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {availableEvents.length > 4 && (
              <Button variant="ghost" size="sm" className="w-full mt-4" onClick={() => setShowAll(!showAll)}>
                {showAll ? 'Show Less' : `Show ${availableEvents.length - 4} More`}
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
