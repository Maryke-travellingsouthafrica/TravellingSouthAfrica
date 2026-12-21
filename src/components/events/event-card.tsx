import Link from 'next/link';
import { CalendarDays, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { ShareButton } from '@/components/listings/share-button';
import { Translatable } from '@/components/translatable';
import { formatEventDateRange, type TimestampLike } from '@/lib/events';
import { getListingPath, getListingUrl } from '@/lib/listing-links';

export interface EventCardData {
  id: string;
  title: string;
  description: string;
  startDate: TimestampLike;
  endDate: TimestampLike;
  townSlug?: string;
  imageUrl?: string;
}

/**
 * An event in a grid, linking to /events/[slug]. Used on /events and in a town page's
 * Events tab. No hooks, so it renders on the server (events page) and the client (town page).
 */
export function EventCard({
  event,
  townName,
  headingLevel = 'h2',
}: {
  event: EventCardData;
  /** The event's town, shown under the date; leave out where the town is obvious. */
  townName?: string | null;
  headingLevel?: 'h2' | 'h3';
}) {
  const formattedDate = formatEventDateRange(event);
  const Heading = headingLevel;

  return (
    <Link href={getListingPath('event', { id: event.id, title: event.title })}>
      <Card className="group overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 h-full">
        <div className="relative h-64 w-full overflow-hidden bg-muted">
          <ImageWithFallback
            src={event.imageUrl}
            alt={event.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <ShareButton
            iconOnly
            url={getListingUrl('event', { id: event.id, title: event.title })}
            title={event.title}
            text={`${event.title} on Travelling South Africa`}
            className="absolute top-2 right-2 z-10 h-9 w-9 rounded-full bg-white/90 hover:bg-white shadow"
          />
          <div className="absolute bottom-0 left-0 w-full p-4 text-white">
            <Heading className="font-headline text-xl font-bold"><Translatable text={event.title} /></Heading>
            {formattedDate && (
              <p className="flex items-center mt-1 text-sm">
                <CalendarDays className="w-4 h-4 mr-1" />
                {formattedDate}
              </p>
            )}
            {townName && (
              <p className="flex items-center mt-1 text-sm">
                <MapPin className="w-4 h-4 mr-1" />
                <Translatable text={townName} />
              </p>
            )}
          </div>
        </div>
        <div className="p-4">
          <p className="text-sm text-muted-foreground line-clamp-3">{event.description}</p>
        </div>
      </Card>
    </Link>
  );
}
