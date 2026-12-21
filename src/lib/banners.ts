/**
 * The client's page banners (client-brief-2026-12/heroes), converted to WebP by
 * scripts/build-hero-images.ts. The page title is part of each image, so <PageBanner> adds a
 * visually hidden <h1> with `title`.
 */

/** Widths written by the build script, used for the srcset. */
export const BANNER_WIDTHS = [640, 1080, 1600, 2170] as const;

export type Banner = {
  /** File stem in public/Images/heroes, e.g. "provinces" → provinces-1080.webp. */
  file: string;
  /** Intrinsic size of the artwork (sets the aspect ratio, so nothing shifts while it loads). */
  width: number;
  height: number;
  /** The page's h1 (visually hidden: the artwork already shows it). */
  title: string;
  alt: string;
  /**
   * Phones only (below md): a taller frame, cropped left and right so the baked-in text is
   * larger. Tuned per image so no text, icon or pill is cut. Desktop always shows the whole image.
   */
  mobile: { aspect: number; position: string };
  // Each ratio keeps the artwork's text (and icons/pills) inside the visible width:
  // visible share of the width = aspect / 3; `position` slides that window over the text.
  /** Edge to edge instead of inside the page container (Routes, so the landscape shows larger). */
  fullBleed?: boolean;
};

const b = (banner: Banner) => banner;

export const BANNERS = {
  provinces: b({
    file: 'provinces',
    width: 2172,
    height: 724,
    title: 'The Nine Provinces',
    alt: 'The Nine Provinces: Table Mountain, a protea and a zebra at sunset, above photos of a lighthouse, vineyards, a baobab, a canyon and spring flowers',
    mobile: { aspect: 1.9, position: '50% 50%' },
  }),
  towns: b({
    file: 'towns',
    width: 2170,
    height: 725,
    title: 'Towns of South Africa',
    alt: 'Towns of South Africa: a jacaranda-lined street with a town sign and a white Cape Dutch building with a café',
    mobile: { aspect: 1.9, position: '53% 50%' },
  }),
  sights: b({
    file: 'sights',
    width: 2170,
    height: 725,
    title: 'Sights to See',
    alt: "Sights to See: Table Mountain and Lion's Head across the beach at sunset",
    mobile: { aspect: 1.75, position: '56% 50%' },
  }),
  routes: b({
    file: 'routes-iconic-routes',
    width: 2170,
    height: 725,
    title: 'Iconic Routes',
    alt: 'Iconic Routes: a road winding through a mountain valley beside a river',
    mobile: { aspect: 1.6, position: '52% 50%' },
    fullBleed: true,
  }),
  planMyTrip: b({
    file: 'plan-my-trip',
    width: 2172,
    height: 724,
    title: 'Plan My Trip',
    alt: 'Plan My Trip: a couple planning a road trip on a laptop, with the steps Create Name, Add Towns and Map it',
    mobile: { aspect: 2.4, position: '53% 50%' },
  }),
  accommodation: b({
    file: 'accommodation',
    width: 2172,
    height: 724,
    title: 'Accommodation',
    alt: 'Find Your Stay: an aerial view of Cape Town, the Atlantic coast and Table Mountain',
    mobile: { aspect: 2, position: '50% 50%' },
  }),
  addYourListing: b({
    file: 'add-your-listing',
    width: 2172,
    height: 724,
    title: 'Add Your Listing',
    alt: 'Add Your Listing: a tablet showing Add Your Listing above a busy waterfront terrace',
    mobile: { aspect: 2.1, position: '50% 50%' },
  }),
  serviceProviders: b({
    file: 'service-providers',
    width: 2170,
    height: 725,
    title: 'Service Providers in South Africa',
    alt: 'Service Providers in South Africa: a farm restaurant terrace with a chalkboard listing accommodation, restaurants, activities, tours and local services',
    mobile: { aspect: 2.55, position: '100% 50%' },
  }),
  blog: b({
    file: 'blog',
    width: 2170,
    height: 725,
    title: 'Our Blog',
    alt: 'Our Blog: a camera, hat and map on a rock overlooking the mountains at sunset. Read, discover, be inspired',
    mobile: { aspect: 1.8, position: '60% 50%' },
  }),
  events: b({
    file: 'upcoming-events',
    width: 2170,
    height: 725,
    title: 'Upcoming Events',
    alt: 'Upcoming Events: a festival crowd at sunset with market tents, a stage and the South African flag',
    mobile: { aspect: 2.1, position: '50% 50%' },
  }),
} satisfies Record<string, Banner>;
