import type { Metadata } from 'next';
import { canonical } from '@/lib/site';

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = { alternates: canonical('/service-providers/currency-converter') };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
