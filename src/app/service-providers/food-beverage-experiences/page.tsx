export const dynamic = 'force-dynamic';
import { ServiceProviderListings } from '@/components/service-providers/service-provider-listings';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';


export const metadata: Metadata = pageMetadata({
  title: 'Food & Beverage Experiences',
  description:
    'Discover wine estates, olive tasting rooms, distilleries and other food and drink experiences across South Africa.',
  path: '/service-providers/food-beverage-experiences',
});

export default function FoodBeverageExperiencesPage() {
  return (
    <ServiceProviderListings
      category="Food & Beverage Experiences"
      title="Food & Beverage Experiences"
      description="Discover food and beverage experiences, from tastings to culinary tours."
    />
  );
}
