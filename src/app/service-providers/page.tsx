import { PageBanner } from '@/components/page-banner';
import { BANNERS } from '@/lib/banners';
import { ServiceProviderDirectory } from '@/components/service-providers/service-provider-directory';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

async function getApprovedServiceProviders() {
    try {
      const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
      const firestore = getFirestore(app);
      const providersRef = collection(firestore, 'service_providers');
      const q = query(providersRef);
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => {
          const data = doc.data();
          const plainObject = JSON.parse(JSON.stringify(data));
          return { id: doc.id, ...plainObject };
      }) as any[];
  
    } catch (error) {
      console.error("Error fetching approved service providers:", error);
      return [];
    }
}


export const metadata: Metadata = pageMetadata({
  title: 'Service Providers',
  description:
    'Find restaurants, car hire, tour operators, nightlife, spas and shops across South Africa, plus handy tools for planning your trip.',
  path: '/service-providers',
});

export default async function ServiceProvidersPage() {
  const serviceProviders = await getApprovedServiceProviders();

  return (
    <>
      <PageBanner banner={BANNERS.serviceProviders} />

      <section id="services" className="bg-background py-16 lg:py-24">
        <div className="container mx-auto px-4">
            <ServiceProviderDirectory providers={serviceProviders} />
        </div>
      </section>
    </>
  );
}

    