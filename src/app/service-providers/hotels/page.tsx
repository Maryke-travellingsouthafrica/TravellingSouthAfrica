export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Night Life',
  description:
    'Discover bars, clubs and entertainment venues across South Africa for a night out on your travels.',
  path: '/service-providers/hotels',
});

export default function HotelsPage() {
  return (
    <ServiceProviderListings
      category="Night Life"
      title="Night Life"
      description="Discover the best nightlife, bars, clubs and entertainment venues across South Africa."
    />
  );
}
