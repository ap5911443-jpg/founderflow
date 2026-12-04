import type { MetadataRoute } from 'next';
import { getAppUrl } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getAppUrl();
  const routes = [
    '',
    '/blog',
    '/changelog',
    '/help',
    '/status',
    '/contact',
    '/privacy',
    '/terms',
    '/refund-policy',
    '/dpa',
    '/acceptable-use',
    '/login',
    '/signup',
  ];
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));
}
