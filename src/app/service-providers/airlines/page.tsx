export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { canonical } from '@/lib/site';


export const metadata: Metadata = { alternates: canonical('/service-providers/airlines') };

export default function AirlinesPage() {
  return (
    <ServiceProviderListings
      category="Transport"
      title="Airlines"
      description="Find flights to and within South Africa from major carriers."
    />
  );
}