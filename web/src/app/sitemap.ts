import type { MetadataRoute } from 'next';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import { privacyState } from '@/lib/privacy';
import { sitemapUrls } from '@/lib/sitemap';

// Xuất tĩnh thành /sitemap.xml lúc build (SPEC R7).
export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { warehouses, privacy } = await getSiteData();
  return sitemapUrls(
    site.url,
    warehouses.map((w) => w.slug),
    privacyState(privacy, site.env) === 'live',
  ).map((url) => ({ url }));
}
