import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = pageMetadata({
  title: 'Currency Converter',
  description:
    'Convert major currencies to South African Rand (ZAR) with up-to-date exchange rates, before you go and while you travel.',
  path: '/service-providers/currency-converter',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
