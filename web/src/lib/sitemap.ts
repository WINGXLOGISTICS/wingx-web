/** Trang chính đưa vào sitemap (SPEC R7). Tracking không có: trang đó chỉ báo mã không hợp lệ. */
const PAGES = ['/', '/warehouse/', '/transport/', '/all-in-one/', '/about/', '/quote/'];

/** withPrivacy: trang Privacy đã duyệt (SPEC R8 Đợt 3, mục 3); bản nháp không vào sitemap. */
export function sitemapUrls(base: string, warehouseSlugs: string[], withPrivacy = false): string[] {
  const root = base.replace(/\/+$/, '');
  return [
    ...PAGES,
    ...(withPrivacy ? ['/privacy/'] : []),
    ...warehouseSlugs.map((s) => `/warehouse/${s}/`),
  ].map((p) => root + p);
}
