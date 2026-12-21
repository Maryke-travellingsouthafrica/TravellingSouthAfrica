import type { Metadata } from 'next';

/**
 * The site's one public origin. The apex domain redirects here, so canonicals, the sitemap,
 * Open Graph and structured data all use it. It deliberately ignores NEXT_PUBLIC_SITE_URL:
 * that pointed the canonicals at the apex, and a preview deployment must not claim its own URL.
 */
export const SITE_URL = 'https://www.travellingsouthafrica.co.za';

/** Default share image, used when a page has none of its own. */
export const DEFAULT_OG_IMAGE = 'https://i.ibb.co/nNDFjwr0/Why-2025-Is-Africas-Year-for-Travellers-1140x530.jpg';

/** The root layout's Open Graph. Shared with the home page, which repeats it with its own url (a page's openGraph replaces this one). */
export const defaultOpenGraph: Metadata['openGraph'] = {
  title: 'Travelling South Africa | Free Guide to Provinces, Towns, Sights & Routes 2026',
  description: 'Your free, comprehensive guide to travelling South Africa. Discover the Rainbow Nation with our guides to provinces, towns, sights, routes, and trip planning tools.',
  siteName: 'Travelling South Africa',
  images: [{ url: DEFAULT_OG_IMAGE, width: 1140, height: 530 }],
  locale: 'en_ZA',
  type: 'website',
};

/** A self-referencing canonical, e.g. `canonical('/towns')`. Resolved against metadataBase. */
export function canonical(path: string): Metadata['alternates'] {
  return { canonical: path };
}

/**
 * Title, description, canonical and Open Graph for a page. The root layout's title template
 * turns `title` into "{title} | Travelling South Africa"; og:url is the same address as the canonical.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: canonical(path),
    openGraph: { ...defaultOpenGraph, title: `${title} | Travelling South Africa`, description, url: path },
  };
}
