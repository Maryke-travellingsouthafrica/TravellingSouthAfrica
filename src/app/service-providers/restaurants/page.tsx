export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { canonical } from '@/lib/site';


export const metadata: Metadata = { alternates: canonical('/service-providers/restaurants') };

export default function RestaurantsServicePage() {
  return (
    <ServiceProviderListings
      category="Restaurant"
      title="Restaurants & Dining"
      description="Explore dining options across South Africa."
    />
  );
}