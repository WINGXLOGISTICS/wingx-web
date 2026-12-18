import type { MetadataRoute } from 'next';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import { sitemapUrls } from '@/lib/sitemap';

// Xuất tĩnh thành /sitemap.xml lúc build (SPEC R7).
export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { warehouses } = await getSiteData();
  return sitemapUrls(
    site.url,
    warehouses.map((w) => w.slug),
  ).map((url) => ({ url }));
}
