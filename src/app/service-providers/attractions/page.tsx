export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Attractions & Guides',
  description:
    'Discover attractions, local guides and experiences to book across South Africa.',
  path: '/service-providers/attractions',
});

export default function AttractionsPage() {
  return (
    <ServiceProviderListings
      category="Guide"
      title="Attractions & Guides"
      description="Discover top attractions and book unique experiences across South Africa."
    />
  );
}
