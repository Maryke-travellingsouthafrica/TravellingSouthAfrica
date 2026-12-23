import Link from 'next/link';
import {
  BedDouble,
  FileCheck,
  FileText,
  Mail,
  Map as MapIcon,
  MapPin,
  MessageCircleMore,
  Monitor,
  Mountain,
  NotebookPen,
  RefreshCcw,
  Route,
  ShieldCheck,
  Signpost,
  Smartphone,
  Star,
  Store,
  Tablet,
  Target,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Translatable } from './translatable';
import { COMPANY, PAIA_PUBLISHED } from '@/lib/company';
import { cn } from '@/lib/utils';

/**
 * Footer background photo.
 * TODO(client): temporary crop of the landscape in the footer artwork; swap in the client's
 * clean photo by changing this path (any width; it is cropped to fit).
 */
const FOOTER_BG = '/Images/footer/footer-bg.webp';

/** The map-and-flag part of the logo; its dark wordmark wouldn't read on the dark footer. */
const LOGO_EMBLEM = '/Images/footer/tsa-emblem.png';

/** The yellow of the brush strokes in the artwork. */
const BRUSH_YELLOW = 'text-[#F6C200]';

const FOCUS =
  'rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6C200] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d120c]';

type NavItem = { href: string; name: string; icon: LucideIcon };

const columns: { heading: string; items: NavItem[] }[] = [
  {
    heading: 'Explore',
    items: [
      { href: '/provinces', name: 'Provinces', icon: MapPin },
      { href: '/towns', name: 'Towns', icon: Signpost },
      { href: '/sights', name: 'Sights', icon: Mountain },
      { href: '/routes', name: 'Routes', icon: MapIcon },
      { href: '/accommodations', name: 'Accommodations', icon: BedDouble },
      { href: '/service-providers', name: 'Service Providers', icon: Store },
    ],
  },
  {
    heading: 'Travel Tools',
    items: [
      { href: '/plan-your-trip', name: 'Plan My Trip', icon: Route },
      { href: '/service-providers/currency-converter', name: 'Currency Converter', icon: RefreshCcw },
      { href: '/service-providers/slang', name: 'South African Slang', icon: MessageCircleMore },
    ],
  },
  {
    heading: 'About TSA',
    items: [
      { href: '/about', name: 'About Us', icon: Users },
      { href: '/about#our-mission', name: 'Our Mission', icon: Target },
      { href: '/about#why-tsa', name: 'Why TSA', icon: Star },
    ],
  },
  {
    heading: 'Company',
    items: [
      { href: '/contact', name: 'Contact Us', icon: Mail },
      { href: '/privacy-policy', name: 'Privacy Policy', icon: ShieldCheck },
      { href: '/terms-and-conditions', name: 'Terms & Conditions', icon: FileText },
      // Shown once the PAIA Manual is published (see PAIA_PUBLISHED).
      ...(PAIA_PUBLISHED ? [{ href: '/paia-manual', name: 'PAIA Manual', icon: FileCheck }] : []),
    ],
  },
];

// Brand marks, drawn white on their brand colour as in the artwork.
const FacebookMark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
    <path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V7.05c0-1.03.28-1.73 1.76-1.73z" />
  </svg>
);
const InstagramMark = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="h-4 w-4">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);
const TikTokMark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.73 5.73 0 0 0-.77-.05 5.68 5.68 0 1 0 5.68 5.68V9.01a7.34 7.34 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48z" />
  </svg>
);
const YouTubeMark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
    <path d="M9.5 7.5v9l7.5-4.5z" />
  </svg>
);

const socialLinks = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/people/Travellingsouthafricacoza/61586123114017/?rdid=ac4Uq7NU11pGCXAW&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1BvH8jhpno%2F',
    tile: 'bg-[#1877F2]',
    Mark: FacebookMark,
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/travellingsouthafrica.co.za?utm_source=qr&igsh=ZTV6OGM4MWx2MW1r',
    tile: 'bg-[linear-gradient(45deg,#FEDA75,#FA7E1E_25%,#D62976_50%,#962FBF_75%,#4F5BD5)]',
    Mark: InstagramMark,
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@travellingsouthaf?_r=1&_t=ZS-949r0bDVUzV',
    tile: 'bg-black ring-1 ring-white/30',
    Mark: TikTokMark,
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@travellingsouthafrica',
    tile: 'bg-[#FF0000]',
    Mark: YouTubeMark,
  },
];

/** A tapered yellow brush stroke, used under headings and as the full-width divider. */
function BrushStroke({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn(BRUSH_YELLOW, className)}
    >
      <path
        fill="currentColor"
        d="M1.8 9.6C38 3.6 98 .9 198 2.2c1.6 0 2 3.4.3 3.8C141 8.6 76 10.6 6 13.6c-3.6.2-5.6-3.4-4.2-4z"
      />
    </svg>
  );
}

function ColumnHeading({ children }: { children: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-brush text-[1.6rem] leading-tight text-white sm:text-[2rem]">
        <Translatable text={children} />
      </h2>
      <BrushStroke className="mt-1 h-2.5 w-28 sm:h-3 sm:w-40" />
    </div>
  );
}

const LINK = cn(
  'inline-flex items-center gap-2 text-[0.95rem] text-white/90 transition-colors hover:text-[#F6C200] sm:gap-3 sm:text-[1.0625rem]',
  FOCUS
);

// Columns: 2 across on phones (a horizontal divider above each new row; Follow Us full width),
// 2 from sm, 3 from md, 5 from xl (vertical dividers).
const COLUMN =
  'border-white/25 max-sm:[&:nth-child(n+3)]:border-t max-sm:[&:nth-child(n+3)]:pt-6 xl:border-l xl:pl-8 xl:first:border-l-0 xl:first:pl-0';

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative isolate overflow-hidden bg-[#0d120c] text-white">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[clamp(260px,24vw,440px)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={FOOTER_BG}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-[30%_top]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/0 from-20% via-[#0d120c]/75 via-60% to-[#0d120c]" />
      </div>

      <div className="container mx-auto px-4 pb-8 pt-[clamp(150px,15vw,250px)]">
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-8 sm:gap-y-10 md:grid-cols-3 xl:grid-cols-5 xl:gap-0"
        >
          {columns.map((column) => (
            <div key={column.heading} className={COLUMN}>
              <ColumnHeading>{column.heading}</ColumnHeading>
              <ul className="space-y-3">
                {column.items.map(({ href, name, icon: Icon }) => (
                  <li key={href}>
                    <Link href={href} className={LINK}>
                      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <Translatable text={name} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className={cn(COLUMN, 'max-sm:col-span-2')}>
            <ColumnHeading>Follow Us</ColumnHeading>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3 sm:block sm:space-y-3">
              {socialLinks.map(({ name, href, tile, Mark }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
                    <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white', tile)}>
                      <Mark />
                    </span>
                    {name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
              <li>
                <Link href="/blog" className={LINK}>
                  <NotebookPen className="h-6 w-6 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <Translatable text="Blog" />
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        <BrushStroke className="mt-12 h-4 w-full" />

        <div className="mt-8 flex flex-col items-center gap-8 lg:flex-row lg:justify-between">
          <Link href="/" className={cn('flex flex-col items-center gap-4 sm:flex-row', FOCUS)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO_EMBLEM} alt="" width={347} height={136} loading="lazy" className="h-16 w-auto md:h-20" />
            <span className="text-center sm:text-left">
              <span className="block text-2xl font-bold tracking-tight lg:text-4xl">TravellingSouthAfrica.co.za</span>
              <span className="mt-1 block font-brush text-xl text-white/95 lg:text-3xl">
                <Translatable text="Map it. Plan it. Own it." />
              </span>
              <BrushStroke className="mx-auto mt-1 h-3 w-48 sm:mx-0 sm:ml-10 lg:w-72" />
            </span>
          </Link>

          <div className="flex flex-col items-center lg:border-l lg:border-white/40 lg:pl-10">
            <div className="flex items-end gap-3" aria-hidden="true">
              <Monitor className="h-12 w-12" strokeWidth={1.5} />
              <Tablet className="h-10 w-10" strokeWidth={1.5} />
              <Smartphone className="h-8 w-8" strokeWidth={1.5} />
            </div>
            <p className="mt-2 whitespace-nowrap font-brush text-xl lg:text-2xl">
              <Translatable text="Plan" /> <span className={BRUSH_YELLOW}>•</span>{' '}
              <Translatable text="Discover" /> <span className={BRUSH_YELLOW}>•</span>{' '}
              <Translatable text="Explore" />
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-2 border-t border-white/15 pt-6 text-center text-sm text-white/80 lg:grid-cols-[1fr_auto_1fr] lg:gap-0 lg:text-left">
          <p>
            &copy; {year} {COMPANY.legalName}. <Translatable text="All rights reserved." className="whitespace-nowrap" />
          </p>
          <p className="lg:border-x lg:border-white/40 lg:px-6">
            <Translatable text="Registration:" /> {COMPANY.registrationNumber}
          </p>
          <p className="lg:text-right">
            <Translatable text="A South African Travel Discovery Platform." />
          </p>
        </div>
      </div>
    </footer>
  );
};
