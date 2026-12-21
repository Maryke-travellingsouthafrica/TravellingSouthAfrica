export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Restaurants & Dining',
  description:
    'Explore restaurants across South Africa, from fine dining to local eateries, and find somewhere good to eat wherever you stop.',
  path: '/service-providers/restaurants',
});

export default function RestaurantsServicePage() {
  return (
    <ServiceProviderListings
      category="Restaurant"
      title="Restaurants & Dining"
      description="Explore dining options across South Africa."
    />
  );
}