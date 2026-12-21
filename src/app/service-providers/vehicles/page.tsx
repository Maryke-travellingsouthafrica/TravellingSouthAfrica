export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Car Hire & Transport',
  description:
    'Find car hire, vehicle rental and transport services across South Africa for getting around on your trip.',
  path: '/service-providers/vehicles',
});

export default function VehiclesPage() {
  return (
    <ServiceProviderListings
      category="Car Hire & Transport"
      title="Car Hire & Transport"
      description="Find car hire, transport and vehicle rental services across South Africa."
    />
  );
}
