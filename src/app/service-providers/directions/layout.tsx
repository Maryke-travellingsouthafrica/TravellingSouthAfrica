import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

// The page is a client component, so its metadata lives here.
// /directions and /tools/directions 301 here (next.config.ts).
export const metadata: Metadata = pageMetadata({
  title: 'Get Directions',
  description:
    'Plan the best route for your journey across South Africa and get directions between any two places.',
  path: '/service-providers/directions',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
