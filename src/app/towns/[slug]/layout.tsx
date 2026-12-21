import type { Metadata } from 'next';
import { towns } from '@/lib/data/towns';
import { provinces } from '@/lib/data/provinces';
import { canonical, defaultOpenGraph } from '@/lib/site';

// The page is a client component, so its metadata lives here. Same title and description
// the page sets in the browser, now in the server-rendered HTML too.
export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const town = towns.find((t) => t.slug === slug);
  if (!town) return {};
  const province = provinces.find((p) => p.slug === town.provinceSlug);
  const title = `${town.name} Travel Guide | Travelling South Africa | Travel SA`;
  const description = `Your travel guide to ${town.name}, ${province?.name || 'South Africa'}. Discover highlights, attractions, and more with Travelling South Africa (Travel SA).`;
  const path = `/towns/${town.slug}`;
  return {
    title: { absolute: title },
    description,
    alternates: canonical(path),
    openGraph: { ...defaultOpenGraph, title, description, url: path },
  };
}

export default function TownLayout({ children }: { children: React.ReactNode }) {
  return children;
}
