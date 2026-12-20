// Logic trang blog (SPEC R9). Danh sách chủ đề nằm ở @wingx/blog, dùng chung với Studio.
// Test: blog.test.ts.
import { RECOMMENDED_MAX, seriesBySlug, TOPICS } from '@wingx/blog';
import { SANITY_CDN } from './warehouse-view';
import type { Locale } from './i18n/locales';
import {
  localizedPath,
  postPath as routePostPath,
  topicPath as routeTopicPath,
} from './i18n/routes';

export const WORDS_PER_MINUTE = 200;

export interface PostCover {
  url: string;
  alt: string;
  credit: string;
  width: number;
  height: number;
}

/** Đủ cho thẻ bài ở trang danh sách. `text` là chữ thuần của nội dung, để tính thời gian đọc. */
export interface PostSummary {
  title: string;
  slug: string;
  description: string;
  /** Dạng 2026-12-18. */
  publishedAt: string;
  topic: string;
  cover: PostCover | null;
  text: string;
  /** Slug các bài "Recommended", theo thứ tự đã chọn trong Studio. */
  recommended: string[];
  /** Ngôn ngữ bài; dữ liệu cũ không có thì là en. */
  language?: Locale | undefined;
  /** Slug bản dịch (ô "Bản dịch" trong Studio), không có thì null. */
  translation?: string | null | undefined;
  /** Ngày cập nhật của bản này, dạng 2026-12-22; không có thì null (SPEC R16 mục 7). */
  updatedAt?: string | null | undefined;
  /** Loạt bài (slug trong @wingx/blog SERIES) và thứ tự trong loạt (SPEC R16 mục 10). */
  series?: string | null | undefined;
  seriesPart?: number | null | undefined;
}

/**
 * Slug bài → slug bản dịch, khóa có ngôn ngữ ("en:slug", "vi:slug") vì hai bản có thể trùng slug.
 * Thêm khóa "topic:<ngôn ngữ>:<chủ đề>" cho chủ đề có bài, để nút EN | VI, hreflang và sitemap
 * không trỏ sang trang chủ đề chưa có ở ngôn ngữ kia.
 */
export type PostTranslations = Readonly<Record<string, string>>;

/** Bảng bản dịch từ danh sách bài cả hai ngôn ngữ; chỉ giữ cặp nối được cả hai chiều hoặc một chiều có bài thật. */
export function postTranslations(posts: PostSummary[]): PostTranslations {
  const has = new Set(posts.map((p) => `${p.language ?? 'en'}:${p.slug}`));
  const map: Record<string, string> = {};
  for (const p of posts) {
    const from = p.language ?? 'en';
    if (p.topic) map[`topic:${from}:${p.topic}`] = p.topic;
    const to = from === 'en' ? 'vi' : 'en';
    if (p.translation && has.has(`${to}:${p.translation}`)) {
      map[`${from}:${p.slug}`] = p.translation;
      map[`${to}:${p.translation}`] ??= p.slug;
    }
  }
  return map;
}

export function readingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export function sortPosts<T extends PostSummary>(posts: T[]): T[] {
  return [...posts].sort(
    (a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title),
  );
}

export interface TopicCount {
  slug: string;
  en: string;
  vi: string;
  count: number;
}

/** Chủ đề có bài, theo thứ tự cố định của @wingx/blog. */
export function topicCounts(posts: PostSummary[]): TopicCount[] {
  return TOPICS.map((t) => ({
    slug: t.slug as string,
    en: t.en as string,
    vi: t.vi as string,
    count: posts.filter((p) => p.topic === t.slug).length,
  })).filter((t) => t.count > 0);
}

export function postsInTopic<T extends PostSummary>(posts: T[], topic: string): T[] {
  return posts.filter((p) => p.topic === topic);
}

const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/** Mọi từ trong ô tìm kiếm đều có trong tiêu đề hoặc mô tả (bỏ dấu, không phân biệt hoa thường). */
export function matchesQuery(
  post: Pick<PostSummary, 'title' | 'description'>,
  query: string,
): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const hay = fold(`${post.title} ${post.description}`);
  return words.every((w) => hay.includes(w));
}

export function recommendedPosts<T extends PostSummary>(all: T[], slugs: string[]): T[] {
  return slugs
    .map((s) => all.find((p) => p.slug === s))
    .filter((p): p is T => Boolean(p))
    .slice(0, RECOMMENDED_MAX);
}

/** Ảnh bìa cắt đúng khung thẻ. Ảnh không phải từ Sanity (dữ liệu test) giữ nguyên. */
export function coverCrop(url: string, width: number, height: number): string {
  if (!url.startsWith(SANITY_CDN)) return url;
  return `${url}?w=${width}&h=${height}&fit=crop&auto=format&q=75`;
}

/** Ảnh bìa blog làm cỡ 1200×630. Ô nổi bật hiện nguyên ảnh, cùng tỉ lệ này. */
export const COVER = { w: 1200, h: 630 } as const;
/** Ảnh nhỏ (danh sách /blog/, Related posts): 210×135 hiển thị, tải 2x; ảnh bìa chừa lề hai bên. */
export const THUMB = { w: 420, h: 270 } as const;

/**
 * URL ảnh bìa cho thẻ bài. Khung CSS phải cùng tỉ lệ (blog.module.css, post.module.css),
 * nếu không ảnh bị cắt hai lần. Test: blog-cover.test.ts.
 */
export function coverImage(
  url: string,
  featured: boolean,
): { src: string; srcSet: string | undefined } {
  if (!url.startsWith(SANITY_CDN)) return { src: url, srcSet: undefined };
  if (!featured) return { src: coverCrop(url, THUMB.w, THUMB.h), srcSet: undefined };
  const sizes = [640, COVER.w].map((w) => ({ w, h: Math.round((w * COVER.h) / COVER.w) }));
  return {
    src: coverCrop(url, COVER.w, COVER.h),
    srcSet: sizes.map((s) => `${coverCrop(url, s.w, s.h)} ${s.w}w`).join(', '),
  };
}

export const postPath = (slug: string, l: Locale = 'en') => routePostPath(slug, l);
export const topicPath = (slug: string, l: Locale = 'en') => routeTopicPath(slug, l);

/** Mục "Recommended" ở cột phải /blog/: bài gợi ý của bài mới nhất (Nhi chốt 18/12/2026, cách A). */
export function blogRecommended<T extends PostSummary>(sorted: T[]): T[] {
  const latest = sorted[0];
  if (!latest) return [];
  return recommendedPosts(
    sorted,
    latest.recommended.filter((s) => s !== latest.slug),
  );
}

/** Số bài mỗi lần hiện ở trang danh sách, kể cả thẻ lớn (SPEC R16 mục 2). */
export const PAGE_SIZE = 5;

/** Bài đang hiện khi đã bấm "Xem thêm" tới `count` bài, và số bài còn ẩn. */
export function pagePosts<T>(items: T[], count: number): { shown: T[]; left: number } {
  return { shown: items.slice(0, count), left: Math.max(0, items.length - count) };
}

/** Xếp danh sách theo thứ tự slug; bài không có trong thứ tự giữ nguyên ở cuối. */
export function sortByOrder<T extends { slug: string }>(items: T[], order: string[]): T[] {
  const rank = new Map(order.map((s, i) => [s, i]));
  return [...items].sort((a, b) => (rank.get(a.slug) ?? Infinity) - (rank.get(b.slug) ?? Infinity));
}

/** Bài trước (cũ hơn liền trước) và bài sau (mới hơn liền sau) theo ngày đăng (SPEC R16 mục 6). */
export function adjacentPosts<T extends PostSummary>(
  posts: T[],
  slug: string,
): { prev: T | null; next: T | null } {
  const sorted = sortPosts(posts);
  const i = sorted.findIndex((p) => p.slug === slug);
  if (i < 0) return { prev: null, next: null };
  return { prev: sorted[i + 1] ?? null, next: sorted[i - 1] ?? null };
}

/** Khung loạt bài (SPEC R16 mục 10): null khi bài không thuộc loạt hoặc loạt chưa có 2 bài. */
export function seriesOf<T extends PostSummary>(posts: T[], post: PostSummary) {
  const series = post.series ? seriesBySlug(post.series) : null;
  if (!series) return null;
  const parts = posts
    .filter((p) => p.series === series.slug && p.seriesPart != null)
    .sort((a, b) => a.seriesPart! - b.seriesPart!);
  if (parts.length < 2) return null;
  return { series, parts, index: parts.findIndex((p) => p.slug === post.slug) };
}

/**
 * Phần trăm đã đọc của thân bài (0 tới 1) cho thanh tiến độ (SPEC R16 mục 9): 0 khi đáy màn hình
 * ở đầu thân bài, 1 khi đáy màn hình qua hết mục Nguồn. top, bottom tính từ đầu trang.
 */
export function readProgress(scrollY: number, viewport: number, top: number, bottom: number) {
  if (bottom <= top) return 0;
  return Math.min(1, Math.max(0, (scrollY + viewport - top) / (bottom - top)));
}

/**
 * Khối "Latest insights" trên trang chủ (SPEC R16 mục 11): 8 bài mới nhất trong dải thẻ cuộn ngang,
 * desktop thấy 4, bấm mũi tên xem thêm (Nhi duyệt 20/12/2026).
 */
export const LATEST_MAX = 8;

export function latestPosts<T extends PostSummary>(posts: T[]): T[] {
  return sortPosts(posts).slice(0, LATEST_MAX);
}

export const RELATED_MAX = 3;

/** "Related posts": bài cùng chủ đề, bỏ bài đang đọc, mới nhất trước. */
export function relatedPosts<T extends PostSummary>(all: T[], current: PostSummary): T[] {
  return sortPosts(all.filter((p) => p.topic === current.topic && p.slug !== current.slug)).slice(
    0,
    RELATED_MAX,
  );
}

interface NavLink {
  label: string;
  href: string;
}

/** Menu và chân trang: "Blog" ngay sau Tracking, chỉ khi có bài tiếng Anh (Nhi chốt 18/12/2026). */
export function withBlogLink(links: NavLink[], hasPosts: boolean, l: Locale = 'en'): NavLink[] {
  if (!hasPosts) return links;
  const i = links.findIndex((x) => x.href === localizedPath('tracking', l));
  const out = [...links];
  out.splice(i + 1, 0, { label: 'Blog', href: localizedPath('blog', l) });
  return out;
}
