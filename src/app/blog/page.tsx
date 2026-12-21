import type { Metadata } from 'next';
import BlogPageClient from '@/components/Blog/BlogPageClient';
import { canonical } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Our Blog',
  description:
    'Our Blog from Travelling South Africa: travel stories, town spotlights and tips for exploring South Africa, plus our latest Instagram and Facebook posts.',
  alternates: canonical('/blog'),
  openGraph: {
    title: 'Our Blog | Travelling South Africa',
    description: 'Travel stories, town spotlights and tips for exploring South Africa.',
    url: '/blog',
    siteName: 'Travelling South Africa',
    type: 'website',
  },
};

export default function BlogPage() {
  return <BlogPageClient />;
}
