import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = pageMetadata({
  title: 'Plan Your Trip',
  description:
    'Plan your South African trip: save the towns, sights and routes you want to visit and keep your favourite destinations in one place.',
  path: '/plan-your-trip',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
