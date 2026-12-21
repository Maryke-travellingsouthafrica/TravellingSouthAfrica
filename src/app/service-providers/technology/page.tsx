export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Shops',
  description:
    'Browse shops across South Africa for souvenirs, gifts and local goods to take home.',
  path: '/service-providers/technology',
});

export default function ShopsPage() {
  return (
    <ServiceProviderListings
      category="Shops"
      title="Shops"
      description="Browse a variety of shops for souvenirs, gifts, and local goods."
    />
  );
}
