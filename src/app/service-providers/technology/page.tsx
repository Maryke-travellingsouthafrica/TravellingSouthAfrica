export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { canonical } from '@/lib/site';


export const metadata: Metadata = { alternates: canonical('/service-providers/technology') };

export default function ShopsPage() {
  return (
    <ServiceProviderListings
      category="Shop"
      title="Shops"
      description="Browse a variety of shops for souvenirs, gifts, and local goods."
    />
  );
}
