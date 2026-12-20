import { counterpartPath, postPath, type CounterpartOptions } from './i18n/routes';
import type { Locale } from './i18n/locales';
/** Trang chính đưa vào sitemap (SPEC R7). Tracking không có: trang đó chỉ báo mã không hợp lệ. */
const PAGES = [
  '/',
  '/warehouse/',
  '/transport/',
  '/all-in-one/',
  '/about/',
  '/quote/',
  '/careers/',
];

/** withPrivacy: trang Privacy đã duyệt (SPEC R8 Đợt 3, mục 3); bản nháp không vào sitemap. */
/** blog: chủ đề có bài và slug các bài tiếng Anh (SPEC R9). Chưa có bài thì không có link blog. */
export function sitemapUrls(
  base: string,
  warehouseSlugs: string[],
  withPrivacy = false,
  blog: { topics: string[]; posts: string[] } = { topics: [], posts: [] },
  /** Slug các vị trí đang "Open" (SPEC R15): vị trí đã đóng không có trong sitemap. */
  jobs: string[] = [],
): string[] {
  const root = base.replace(/\/+$/, '');
  return [
    ...PAGES,
    ...(withPrivacy ? ['/privacy/'] : []),
    ...warehouseSlugs.map((s) => `/warehouse/${s}/`),
    ...jobs.map((s) => `/careers/${s}/`),
    ...(blog.posts.length
      ? [
          '/blog/',
          ...blog.topics.map((t) => `/blog/topic/${t}/`),
          ...blog.posts.map((s) => `/blog/${s}/`),
        ]
      : []),
  ].map((p) => root + p);
}

export interface SitemapEntry {
  url: string;
  alternates?: { languages: { en: string; vi: string } };
}

/**
 * Thêm bản tiếng Việt vào sitemap (SPEC R14 mục 5): URL nào có trang tương ứng thì thêm URL /vi/
 * và cả hai kèm xhtml:link trỏ nhau. Next xuất `alternates.languages` thành xhtml:link.
 */
export function withLanguages(
  urls: string[],
  base: string,
  opts: CounterpartOptions = {},
): SitemapEntry[] {
  const root = base.replace(/\/+$/, '');
  const en: SitemapEntry[] = [];
  const vi: SitemapEntry[] = [];
  for (const url of urls) {
    const path = url.slice(root.length) || '/';
    const other = counterpartPath(path, opts);
    if (!other) {
      en.push({ url });
      continue;
    }
    const languages = { en: url, vi: root + other };
    en.push({ url, alternates: { languages } });
    vi.push({ url: languages.vi, alternates: { languages } });
  }
  return [...en, ...vi];
}

type DatedPost = { slug: string; publishedAt: string; updatedAt?: string | null | undefined };

/**
 * Ngày lastmod cho trang bài, theo URL tuyệt đối (SPEC R16 mục 7): ngày cập nhật của đúng bản
 * ngôn ngữ đó, không có thì ngày đăng.
 */
export function postLastmod(
  base: string,
  posts: Partial<Record<Locale, DatedPost[]>>,
): Record<string, string> {
  const root = base.replace(/\/+$/, '');
  const out: Record<string, string> = {};
  for (const [l, list] of Object.entries(posts) as [Locale, DatedPost[]][])
    for (const p of list) out[root + postPath(p.slug, l)] = p.updatedAt || p.publishedAt;
  return out;
}

/** Gắn lastModified (Next xuất thành lastmod) cho URL có ngày; URL khác giữ nguyên. */
export function withLastmod<T extends { url: string }>(
  entries: T[],
  dates: Record<string, string>,
): (T & { lastModified?: string })[] {
  return entries.map((e) => (dates[e.url] ? { ...e, lastModified: dates[e.url] } : e));
}
