// Logic trang blog (SPEC R9). Danh sách chủ đề nằm ở @wingx/blog, dùng chung với Studio.
// Test: blog.test.ts.
import { RECOMMENDED_MAX, TOPICS } from '@wingx/blog';
import { SANITY_CDN } from './warehouse-view';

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
  count: number;
}

/** Chủ đề có bài, theo thứ tự cố định của @wingx/blog. */
export function topicCounts(posts: PostSummary[]): TopicCount[] {
  return TOPICS.map((t) => ({
    slug: t.slug as string,
    en: t.en as string,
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

export const postPath = (slug: string) => `/blog/${slug}/`;
export const topicPath = (slug: string) => `/blog/topic/${slug}/`;

/** Mục "Recommended" ở cột phải /blog/: bài gợi ý của bài mới nhất (Nhi chốt 18/12/2026, cách A). */
export function blogRecommended<T extends PostSummary>(sorted: T[]): T[] {
  const latest = sorted[0];
  if (!latest) return [];
  return recommendedPosts(
    sorted,
    latest.recommended.filter((s) => s !== latest.slug),
  );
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
export function withBlogLink(links: NavLink[], hasPosts: boolean): NavLink[] {
  if (!hasPosts) return links;
  const i = links.findIndex((l) => l.href === '/tracking/');
  const out = [...links];
  out.splice(i + 1, 0, { label: 'Blog', href: '/blog/' });
  return out;
}
