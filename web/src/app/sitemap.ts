import type { MetadataRoute } from 'next';
import { getPostTranslations, getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import { privacyState } from '@/lib/privacy';
import { LEGAL_UPDATED } from '@/content/legal';
import {
  contentLastmod,
  postLastmod,
  sitemapUrls,
  withLanguages,
  withLastmod,
} from '@/lib/sitemap';
import { topicCounts } from '@/lib/blog';

// Xuất tĩnh thành /sitemap.xml lúc build (SPEC R7).
export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { warehouses, privacy, posts, jobs } = await getSiteData();
  const urls = sitemapUrls(
    site.url,
    warehouses.map((w) => w.slug),
    privacyState(privacy, site.env) === 'live',
    { topics: topicCounts(posts).map((t) => t.slug), posts: posts.map((p) => p.slug) },
    jobs.map((j) => j.slug),
    LEGAL_UPDATED !== null,
  );
  // SPEC R14: có bản tiếng Việt thì thêm URL bản Việt (ở gốc từ R18) và xhtml:link hai chiều.
  const entries = withLanguages(urls, site.url, { posts: await getPostTranslations() });
  // SPEC R16 mục 7: trang bài có lastmod theo ngày cập nhật của từng bản.
  const { posts: viPosts } = await getSiteData('vi');
  return withLastmod(entries, {
    ...postLastmod(site.url, { en: posts, vi: viPosts }),
    // SPEC R20 mục 4: kho, vị trí tuyển dụng, chính sách bảo mật theo lần sửa cuối trong Sanity.
    ...contentLastmod(site.url, {
      warehouses,
      jobs,
      privacyUpdatedAt: privacy?.updatedAt,
      legalUpdatedAt: LEGAL_UPDATED,
    }),
  });
}
