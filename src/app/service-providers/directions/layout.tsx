import type { Metadata } from 'next';
import { canonical } from '@/lib/site';

// The page is a client component, so its metadata lives here.
// /directions and /tools/directions 301 here (next.config.ts).
export const metadata: Metadata = { alternates: canonical('/service-providers/directions') };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
