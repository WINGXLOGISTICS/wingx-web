/** Trang chính đưa vào sitemap (SPEC R7). Tracking không có: trang đó chỉ báo mã không hợp lệ. */
const PAGES = ['/', '/warehouse/', '/transport/', '/all-in-one/', '/about/', '/quote/'];

export function sitemapUrls(base: string, warehouseSlugs: string[]): string[] {
  const root = base.replace(/\/+$/, '');
  return [...PAGES, ...warehouseSlugs.map((s) => `/warehouse/${s}/`)].map((p) => root + p);
}
