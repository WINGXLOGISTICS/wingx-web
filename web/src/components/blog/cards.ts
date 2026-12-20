import { topicBySlug } from '@wingx/blog';
import { blogText } from '@/content/blog';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { coverImage, postPath, readingMinutes, type PostSummary } from '@/lib/blog';

/** Dữ liệu một thẻ bài, tính sẵn ở server: trình duyệt không nhận nội dung bài. */
export interface PostCard {
  slug: string;
  href: string;
  title: string;
  description: string;
  topic: string;
  date: string;
  dateLabel: string;
  readLabel: string;
  cover: { src: string; srcSet: string | undefined; alt: string } | null;
}

export function toCard(post: PostSummary, featured: boolean, l: Locale = 'en'): PostCard {
  const c = post.cover;
  return {
    slug: post.slug,
    href: postPath(post.slug, l),
    title: post.title,
    description: post.description,
    topic: topicBySlug(post.topic)?.[l] ?? '',
    date: post.publishedAt,
    dateLabel: formatDate(post.publishedAt, l),
    readLabel: blogText[l].minRead(readingMinutes(post.text)),
    // Tỉ lệ ảnh và khung CSS khớp nhau: lib/blog.ts COVER, THUMB.
    cover: c && { ...coverImage(c.url, featured), alt: c.alt },
  };
}
