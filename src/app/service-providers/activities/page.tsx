export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Activities',
  description:
    'Find things to do across South Africa: paragliding, zip lines, golf, hiking trails, boat trips, water sports and more.',
  path: '/service-providers/activities',
});

export default function ActivitiesPage() {
  return (
    <ServiceProviderListings
      category="Activities"
      title="Activities"
      description="Discover activities and things to do across South Africa."
    />
  );
}
