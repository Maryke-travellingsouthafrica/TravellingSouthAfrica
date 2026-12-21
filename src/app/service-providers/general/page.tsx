export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Spa & Wellness',
  description:
    'Discover spas, wellness retreats and places to relax and unwind across South Africa.',
  path: '/service-providers/general',
});

export default function GeneralPage() {
  return (
    <ServiceProviderListings
      category="Spa & Wellness"
      title="Spa & Wellness"
      description="Discover spa, wellness and relaxation services across South Africa."
    />
  );
}
