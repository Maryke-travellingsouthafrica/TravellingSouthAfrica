import type { Metadata } from 'next';
import { canonical } from '@/lib/site';

// The page is a client component, so its metadata lives here.
// The three directions pages are identical; /tools/directions is the one in the sitemap.
export const metadata: Metadata = { alternates: canonical('/tools/directions') };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
