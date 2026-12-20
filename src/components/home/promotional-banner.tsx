import Link from 'next/link';
import { Translatable } from '@/components/translatable';
import { cn } from '@/lib/utils';

const headlineText = '🎉 FREE 60-Day Trial!';
const bodyText =
  'List your accommodation, restaurants & must-see services today. Only R350/year after your trial.';
const linkText = 'Click here';

// A wider bar is a longer trip, so it gets more time: the speed stays at about 25px a second.
const MARQUEE_DURATIONS =
  '[--marquee-duration:53s] sm:[--marquee-duration:63s] md:[--marquee-duration:71s] lg:[--marquee-duration:80s] xl:[--marquee-duration:90s] 2xl:[--marquee-duration:102s]';

function BannerMessage() {
  return (
    <p className="py-3 text-sm font-semibold sm:text-base">
      <span className="font-bold text-accent">
        <Translatable text={headlineText} />
      </span>
      <span className="ml-2 text-white">
        <Translatable text={bodyText} />
      </span>
      <span className="ml-2 font-bold text-accent group-hover:underline">
        <Translatable text={linkText} />
      </span>
    </p>
  );
}

export function PromotionalBanner() {
  return (
    <Link href="/add-your-listing" className="group block w-full overflow-x-hidden bg-blue-900">
      <div className="flex min-h-12 items-center">
        <div
          className={cn(
            'shrink-0 animate-marquee whitespace-nowrap pl-[100%] group-hover:[animation-play-state:paused]',
            MARQUEE_DURATIONS,
            'motion-reduce:w-full motion-reduce:animate-none motion-reduce:whitespace-normal motion-reduce:px-4 motion-reduce:text-center'
          )}
        >
          <BannerMessage />
        </div>
      </div>
    </Link>
  );
}
