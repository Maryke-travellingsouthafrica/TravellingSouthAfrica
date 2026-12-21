import { preload } from 'react-dom';
import { BANNER_WIDTHS, type Banner } from '@/lib/banners';
import { cn } from '@/lib/utils';

/**
 * A page's banner: the client's finished artwork, with the heading already in the image.
 *
 * - md and up: the whole image at its own aspect ratio (never cropped), inside the page
 *   container, or edge to edge (capped at 1920px) for `fullBleed` banners.
 * - Phones: a taller frame from the banner's `mobile` settings, so the baked-in text is
 *   larger; only the sides are trimmed, never the text.
 * - A visually hidden <h1> carries the title, because the visible one is part of the image.
 * - `controls` (search bars, forms, links that used to sit inside the old heroes) go in a bar
 *   under the image, or overlapping its bottom edge with `controlsPlacement="overlap"`.
 *
 * It uses <img srcSet> rather than next/image: image optimisation is off in next.config.ts,
 * and next/image then serves only one file. The WebP sizes come from scripts/build-hero-images.ts.
 */
export function PageBanner({
  banner,
  title = banner.title,
  controls,
  controlsPlacement = 'below',
}: {
  banner: Banner;
  /** Overrides the hidden h1, e.g. "Accommodation in Knysna". */
  title?: string;
  controls?: React.ReactNode;
  controlsPlacement?: 'below' | 'overlap';
}) {
  const { file, width, height, alt, mobile, fullBleed } = banner;
  const srcSet = BANNER_WIDTHS.map((w) => `/Images/heroes/${file}-${w}.webp ${w}w`).join(', ');
  const src = `/Images/heroes/${file}-1600.webp`;

  // On phones the image is wider than the screen (the frame crops its sides), so ask for a file
  // as wide as the image is drawn: (height of the frame) × (image aspect ratio).
  const mobileWidth = `calc(${((width / height) / mobile.aspect).toFixed(3)} * 100vw)`;
  const sizes = fullBleed
    ? `(max-width: 767px) ${mobileWidth}, (min-width: 1920px) 1920px, 100vw`
    : `(max-width: 767px) ${mobileWidth}, (min-width: 1536px) 1504px, (min-width: 1280px) 1248px, (min-width: 1024px) 992px, 736px`;

  // The banner is the largest thing above the fold: fetch it with the page.
  preload(src, { as: 'image', imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: 'high' });

  return (
    <section aria-label={title}>
      <h1 className="sr-only">{title}</h1>
      <div className={cn('mx-auto', fullBleed ? 'max-w-[1920px]' : 'md:container md:px-4 md:pt-6')}>
        <div
          className="relative aspect-[var(--banner-mobile-aspect)] w-full overflow-hidden md:aspect-[var(--banner-aspect)]"
          style={
            {
              '--banner-aspect': `${width} / ${height}`,
              '--banner-mobile-aspect': `${mobile.aspect}`,
              '--banner-mobile-position': mobile.position,
            } as React.CSSProperties
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            width={width}
            height={height}
            alt={alt}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover [object-position:var(--banner-mobile-position)] md:object-contain md:[object-position:50%_50%]"
          />
        </div>
      </div>

      {controls &&
        (controlsPlacement === 'overlap' ? (
          <div className="container relative z-10 mx-auto -mt-8 px-4 md:-mt-10">
            <div className="rounded-lg border bg-card p-4 shadow-lg">{controls}</div>
          </div>
        ) : (
          <div className={cn('mx-auto', fullBleed ? 'max-w-[1920px]' : 'md:container md:px-4')}>
            <div className="border-b bg-secondary/60 px-4 py-4 md:rounded-b-lg md:border-x">{controls}</div>
          </div>
        ))}
    </section>
  );
}
