import type { MetadataRoute } from 'next';
import { getAppUrl } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getAppUrl();
  const routes = ['', '/blog', '/changelog', '/contact', '/privacy', '/terms', '/refund-policy', '/login', '/signup'];
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));
}
