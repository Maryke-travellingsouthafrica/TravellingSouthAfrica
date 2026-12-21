export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Travel Agents & Tour Operators',
  description:
    'Connect with travel agents and tour operators who can help you plan and book your South African trip.',
  path: '/service-providers/travel-agents',
});

export default function TravelAgentsPage() {
  return (
    <ServiceProviderListings
      category="Tour Operator"
      title="Travel Agents & Tour Operators"
      description="Connect with expert travel agents to plan your perfect South African trip."
    />
  );
}
