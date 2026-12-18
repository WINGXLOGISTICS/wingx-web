import type { MetadataRoute } from 'next';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import { privacyState } from '@/lib/privacy';
import { sitemapUrls } from '@/lib/sitemap';
import { topicCounts } from '@/lib/blog';

// Xuất tĩnh thành /sitemap.xml lúc build (SPEC R7).
export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { warehouses, privacy, posts } = await getSiteData();
  return sitemapUrls(
    site.url,
    warehouses.map((w) => w.slug),
    privacyState(privacy, site.env) === 'live',
    { topics: topicCounts(posts).map((t) => t.slug), posts: posts.map((p) => p.slug) },
  ).map((url) => ({ url }));
}
