export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { canonical } from '@/lib/site';


export const metadata: Metadata = { alternates: canonical('/service-providers/travel-agents') };

export default function TravelAgentsPage() {
  return (
    <ServiceProviderListings
      category="Tour Operator"
      title="Travel Agents & Tour Operators"
      description="Connect with expert travel agents to plan your perfect South African trip."
    />
  );
}
