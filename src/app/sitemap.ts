import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, priority: 1.0 },
    { url: `${base}/survey`, lastModified: now, priority: 0.9 },
    { url: `${base}/result`, lastModified: now, priority: 0.5 },
    { url: `${base}/consult`, lastModified: now, priority: 0.8 },
  ];
}
