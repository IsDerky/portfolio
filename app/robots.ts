import type { MetadataRoute } from 'next';
import { WEB } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${WEB}/sitemap.xml`,
    host: WEB,
  };
}
