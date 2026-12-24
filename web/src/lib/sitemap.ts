import {
  counterpartPath,
  jobPath,
  pagePath,
  postPath,
  topicPath,
  warehousePath,
  type CounterpartOptions,
} from './i18n/routes';
import type { Locale } from './i18n/locales';
/** Trang chính đưa vào sitemap (SPEC R7). Tracking không có: trang đó chỉ báo mã không hợp lệ. */
const PAGES = (
  ['home', 'warehouse', 'transport', 'allInOne', 'about', 'quote', 'careers', 'contact'] as const
).map((k) => pagePath(k, 'en'));

/** withPrivacy: trang Privacy đã duyệt (SPEC R8 Đợt 3, mục 3); bản nháp không vào sitemap. */
/** blog: chủ đề có bài và slug các bài tiếng Anh (SPEC R9). Chưa có bài thì không có link blog.
 *  Danh sách lấy bản tiếng Anh (/en/...); withLanguages thêm bản tiếng Việt ở gốc (SPEC R18 mục 2). */
export function sitemapUrls(
  base: string,
  warehouseSlugs: string[],
  withPrivacy = false,
  blog: { topics: string[]; posts: string[] } = { topics: [], posts: [] },
  /** Slug các vị trí đang "Open" (SPEC R15): vị trí đã đóng không có trong sitemap. */
  jobs: string[] = [],
  /** Điều khoản, Khiếu nại đã có ngày đăng (SPEC R21); bản xem trước không vào sitemap. */
  withLegal = false,
): string[] {
  const root = base.replace(/\/+$/, '');
  return [
    ...PAGES,
    ...(withPrivacy ? [pagePath('privacy', 'en')] : []),
    ...(withLegal ? [pagePath('terms', 'en'), pagePath('complaints', 'en')] : []),
    ...warehouseSlugs.map((s) => warehousePath(s, 'en')),
    ...jobs.map((s) => jobPath(s, 'en')),
    ...(blog.posts.length
      ? [
          pagePath('blog', 'en'),
          ...blog.topics.map((t) => topicPath(t, 'en')),
          ...blog.posts.map((s) => postPath(s, 'en')),
        ]
      : []),
  ].map((p) => root + p);
}

export interface SitemapEntry {
  url: string;
  alternates?: { languages: { en: string; vi: string } };
}

/**
 * Thêm bản tiếng Việt vào sitemap (SPEC R14 mục 5): URL nào có trang tương ứng thì thêm URL bản Việt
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

/**
 * lastmod cho trang từng kho, từng vị trí tuyển dụng và Chính sách bảo mật (SPEC R20 mục 4): lần sửa
 * cuối thật trong Sanity, dùng chung cho hai ngôn ngữ. Trang khác không có ngày thật thì không ghi.
 */
export function contentLastmod(
  base: string,
  data: {
    warehouses: { slug: string; updatedAt?: string | null }[];
    jobs: { slug: string; updatedAt?: string | null }[];
    privacyUpdatedAt?: string | null | undefined;
    /** Ngày đăng của hai trang Điều khoản, Khiếu nại (SPEC R21). */
    legalUpdatedAt?: string | null | undefined;
  },
): Record<string, string> {
  const root = base.replace(/\/+$/, '');
  const out: Record<string, string> = {};
  const add = (path: (l: Locale) => string, date: string | null | undefined) => {
    if (date) for (const l of ['en', 'vi'] as const) out[root + path(l)] = date.slice(0, 10);
  };
  for (const w of data.warehouses) add((l) => warehousePath(w.slug, l), w.updatedAt);
  for (const j of data.jobs) add((l) => jobPath(j.slug, l), j.updatedAt);
  add((l) => pagePath('privacy', l), data.privacyUpdatedAt);
  add((l) => pagePath('terms', l), data.legalUpdatedAt);
  add((l) => pagePath('complaints', l), data.legalUpdatedAt);
  return out;
}

/** Gắn lastModified (Next xuất thành lastmod) cho URL có ngày; URL khác giữ nguyên. */
export function withLastmod<T extends { url: string }>(
  entries: T[],
  dates: Record<string, string>,
): (T & { lastModified?: string })[] {
  return entries.map((e) => (dates[e.url] ? { ...e, lastModified: dates[e.url] } : e));
}
