import type { Metadata } from 'next';

// The page is a client component, so its metadata lives here. Signed-in pages stay
// out of search results; robots.txt lets crawlers in so they can see this tag.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
