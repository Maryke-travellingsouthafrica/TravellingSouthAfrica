export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { canonical } from '@/lib/site';


export const metadata: Metadata = { alternates: canonical('/service-providers/vehicles') };

export default function VehiclesPage() {
  return (
    <ServiceProviderListings
      category="Car Hire & Transport"
      title="Car Hire & Transport"
      description="Find car hire, transport and vehicle rental services across South Africa."
    />
  );
}
