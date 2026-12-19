import { topicBySlug } from '@wingx/blog';
import { blog } from '@/content/blog';
import { coverImage, postPath, readingMinutes, type PostSummary } from '@/lib/blog';
import { dayLabel } from '@/lib/free-space';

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

export function toCard(post: PostSummary, featured: boolean): PostCard {
  const c = post.cover;
  return {
    slug: post.slug,
    href: postPath(post.slug),
    title: post.title,
    description: post.description,
    topic: topicBySlug(post.topic)?.en ?? '',
    date: post.publishedAt,
    dateLabel: dayLabel(post.publishedAt),
    readLabel: blog.minRead(readingMinutes(post.text)),
    // Tỉ lệ ảnh và khung CSS khớp nhau: lib/blog.ts COVER, THUMB.
    cover: c && { ...coverImage(c.url, featured), alt: c.alt },
  };
}
