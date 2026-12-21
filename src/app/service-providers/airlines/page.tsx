export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Airlines',
  description:
    'Find airlines flying to and within South Africa, so you can plan how you\'ll get here and get around.',
  path: '/service-providers/airlines',
});

export default function AirlinesPage() {
  return (
    <ServiceProviderListings
      category="Transport"
      title="Airlines"
      description="Find flights to and within South Africa from major carriers."
    />
  );
}