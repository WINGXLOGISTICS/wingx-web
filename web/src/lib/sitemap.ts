/** Trang chính đưa vào sitemap (SPEC R7). Tracking không có: trang đó chỉ báo mã không hợp lệ. */
const PAGES = ['/', '/warehouse/', '/transport/', '/all-in-one/', '/about/', '/quote/'];

/** withPrivacy: trang Privacy đã duyệt (SPEC R8 Đợt 3, mục 3); bản nháp không vào sitemap. */
/** blog: chủ đề có bài và slug các bài tiếng Anh (SPEC R9). Chưa có bài thì không có link blog. */
export function sitemapUrls(
  base: string,
  warehouseSlugs: string[],
  withPrivacy = false,
  blog: { topics: string[]; posts: string[] } = { topics: [], posts: [] },
): string[] {
  const root = base.replace(/\/+$/, '');
  return [
    ...PAGES,
    ...(withPrivacy ? ['/privacy/'] : []),
    ...warehouseSlugs.map((s) => `/warehouse/${s}/`),
    ...(blog.posts.length
      ? [
          '/blog/',
          ...blog.topics.map((t) => `/blog/topic/${t}/`),
          ...blog.posts.map((s) => `/blog/${s}/`),
        ]
      : []),
  ].map((p) => root + p);
}
