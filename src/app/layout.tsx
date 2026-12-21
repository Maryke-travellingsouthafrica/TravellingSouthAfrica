import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { LanguageProvider } from '@/contexts/language-context';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { FirestoreErrorBoundary } from '@/firebase/firestore/firestore-error-boundary';
import { DEFAULT_OG_IMAGE, SITE_URL, defaultOpenGraph } from '@/lib/site';
import { brushFont } from '@/lib/fonts';

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Travelling South Africa | Travel SA | TravellingSA | Free Guide to Provinces, Towns, Sights & Routes',
    template: '%s | Travelling South Africa',
  },
  description: 'Travelling South Africa (Travel SA) – Your free comprehensive guide to provinces, towns, sights, routes, accommodations, restaurants & attractions in South Africa. Plan your trip today.',
  // No url and no canonical here: every page inherits these, and they used to tell Google each
  // page was the homepage. Each page sets its own canonical instead.
  openGraph: defaultOpenGraph,
  twitter: {
    card: 'summary_large_image',
    title: 'Travelling South Africa | Free Guide to Provinces, Towns, Sights & Routes 2026',
    description: 'Your free, comprehensive guide to travelling South Africa.',
    images: [DEFAULT_OG_IMAGE],
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Travelling South Africa',
  alternateName: ["Travel SA", "TravellingSA"],
  url: siteUrl,
  logo: 'https://i.ibb.co/0prkKCw3/2026-Logo-1-Photoroom.png',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Cape Town',
    addressCountry: 'ZA',
  },
  sameAs: [
    'https://www.facebook.com/people/Travellingsouthafricacoza/61586123114017/',
    'https://www.instagram.com/travellingsouthafrica.co.za?utm_source=qr&igsh=ZTV6OGM4MWx2MW1r',
    'https://www.tiktok.com/@travellingsouthaf?_r=1&_t=ZS-949r0bDVUzV',
    'https://www.youtube.com/@travellingsouthafrica',
  ],
  keywords: "travel south africa, travelling south africa, travel sa, travellingsa, south africa travel guide"
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  url: siteUrl,
  name: 'Travelling South Africa',
  alternateName: ["Travel SA", "TravellingSA"],
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      'urlTemplate': `${siteUrl}/towns?search={search_term_string}`
    },
    'query-input': 'required name=search_term_string',
  },
  keywords: "travel south africa, travelling south africa, travel sa, travellingsa, south africa travel guide"
};

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Travelling South Africa',
  image: 'https://i.ibb.co/0prkKCw3/2026-Logo-1-Photoroom.png',
  '@id': siteUrl,
  url: siteUrl,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Cape Town',
    addressCountry: 'ZA'
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: -33.9249,
    longitude: 18.4241
  },
  keywords: "travel south africa, travelling south africa, travel sa, travellingsa"
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={brushFont.variable} suppressHydrationWarning>
      <head>
        {/* GA4 direct tag (Measurement ID: G-PZS244GVLR). Replaced a previous GTM container
            (GTM-05SCK85RK9) that was removed — do not reintroduce GTM here alongside this. */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-PZS244GVLR"
          strategy="afterInteractive"
        />
        <Script
          id="gtag-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-PZS244GVLR');
            `,
          }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Playfair+Display:wght@700&display=swap"
          rel="stylesheet"
        />
        <Script
          id="organization-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Script
          id="website-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <Script
          id="localbusiness-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
      </head>
      <body className="font-body antialiased text-base">
        <FirebaseClientProvider>
          <FirestoreErrorBoundary>
            <LanguageProvider>
              <div className="flex min-h-screen flex-col">
                <Header />
                <main className="flex-grow">{children}</main>
                <Footer />
              </div>
              <Toaster />
            </LanguageProvider>
          </FirestoreErrorBoundary>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
