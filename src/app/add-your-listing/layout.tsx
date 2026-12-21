import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = pageMetadata({
  title: 'Add Your Listing',
  description:
    'List your accommodation, restaurant, tour or other travel business on Travelling South Africa and reach people planning their trips.',
  path: '/add-your-listing',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
