import type { Metadata } from 'next';
import Script from 'next/script';
import TownsClient from './TownsPageClient';
import { SITE_URL, pageMetadata } from '@/lib/site';

const siteUrl = SITE_URL;

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
    { '@type': 'ListItem', position: 2, name: 'Towns', item: `${siteUrl}/towns` },
  ],
};

export const metadata: Metadata = pageMetadata({
  title: 'Towns & Cities',
  description:
    'Search more than 800 South African towns and cities and find things to see, places to stay and sights nearby.',
  path: '/towns',
});

export default function TownsPage() {
  return (
    <>
      <Script
        id="towns-breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <TownsClient />
    </>
  );
}
