import Link from 'next/link';
import { Translatable } from '@/components/translatable';
import { cn } from '@/lib/utils';

const headlineText = '🎉 FREE 60-Day Trial!';
const bodyText =
  'List your accommodation, restaurants & must-see services today. Only R350/year after your trial.';
const linkText = 'Click here';

// A wider bar is a longer trip, so it gets more time: the speed stays at about 40px a second.
// The negative delay starts the first trip part-way, with the message about a third of the way
// across, so the bar is never empty when the page opens.
const MARQUEE_TIMING = [
  '[--marquee-duration:32s] [--marquee-delay:-6.3s]',
  'sm:[--marquee-duration:43s] sm:[--marquee-delay:-11.4s]',
  'md:[--marquee-duration:48s] md:[--marquee-delay:-14.6s]',
  'lg:[--marquee-duration:54s] lg:[--marquee-delay:-18.7s]',
  'xl:[--marquee-duration:61s] xl:[--marquee-delay:-22.8s]',
  '2xl:[--marquee-duration:69s] 2xl:[--marquee-delay:-28.4s]',
];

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
            MARQUEE_TIMING,
            'motion-reduce:w-full motion-reduce:animate-none motion-reduce:whitespace-normal motion-reduce:px-4 motion-reduce:text-center'
          )}
        >
          <BannerMessage />
        </div>
      </div>
    </Link>
  );
}
