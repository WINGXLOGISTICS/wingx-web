import { topicBySlug } from '@wingx/blog';
import { blog } from '@/content/blog';
import { coverCrop, postPath, readingMinutes, type PostSummary } from '@/lib/blog';
import { dayLabel } from '@/lib/free-space';
import { SANITY_CDN } from '@/lib/warehouse-view';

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

// Ảnh lớn của bài mới nhất: khung 15:7, máy tính 1200px, điện thoại 640px. Ảnh nhỏ: 210×135 hiển thị, tải 2x.
const LARGE = [640, 1200].map((w) => ({ w, h: Math.round((w * 7) / 15) }));
const THUMB = { w: 420, h: 270 };

export function toCard(post: PostSummary, featured: boolean): PostCard {
  const c = post.cover;
  const sanity = c?.url.startsWith(SANITY_CDN) ?? false;
  return {
    slug: post.slug,
    href: postPath(post.slug),
    title: post.title,
    description: post.description,
    topic: topicBySlug(post.topic)?.en ?? '',
    date: post.publishedAt,
    dateLabel: dayLabel(post.publishedAt),
    readLabel: blog.minRead(readingMinutes(post.text)),
    cover: c && {
      src: featured ? coverCrop(c.url, 1200, 560) : coverCrop(c.url, THUMB.w, THUMB.h),
      srcSet:
        featured && sanity
          ? LARGE.map((s) => `${coverCrop(c.url, s.w, s.h)} ${s.w}w`).join(', ')
          : undefined,
      alt: c.alt,
    },
  };
}
