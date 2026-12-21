export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { canonical } from '@/lib/site';


export const metadata: Metadata = { alternates: canonical('/service-providers/hotels') };

export default function HotelsPage() {
  return (
    <ServiceProviderListings
      category="Night Life"
      title="Night Life"
      description="Discover the best nightlife, bars, clubs and entertainment venues across South Africa."
    />
  );
}
