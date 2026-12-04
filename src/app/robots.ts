import type { MetadataRoute } from 'next';
import { getAppUrl } from '@/lib/config';

export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/blog', '/changelog', '/contact', '/privacy', '/terms', '/refund-policy'],
        disallow: ['/dashboard/', '/admin/', '/api/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
