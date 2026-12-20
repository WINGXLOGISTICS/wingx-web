import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sortByOrder, type PostSummary, type TopicCount } from '@/lib/blog';
import type { Locale } from '@/lib/i18n/locales';
import { BlogBrowser } from './BlogBrowser';
import { BlogSidebar } from './BlogSidebar';
import { TopicChips } from './TopicChips';
import { toCard } from './cards';
import styles from './blog.module.css';

interface Props {
  title: string;
  posts: PostSummary[];
  topics: TopicCount[];
  current?: string;
  total: number;
  recommended: PostSummary[];
  /** Thứ tự "Most read" của mọi bài ngôn ngữ này; null khi chưa đủ dữ liệu (SPEC R16 mục 1). */
  mostRead?: string[] | null;
  /** Link LinkedIn, Facebook cho khung Follow (SPEC R16 mục 8). */
  social?: { label: string; href: string }[];
  locale?: Locale;
}

/** Dùng chung cho /blog/, /blog/topic/[slug]/ và bản /vi/ (mẫu B2). */
export async function BlogPage({
  title,
  posts,
  topics,
  current,
  total,
  recommended,
  mostRead = null,
  social = [],
  locale = 'en',
}: Props) {
  // Ghost X nhúng thẳng lúc build, như trang Home.
  // Thẻ lớn: bài đầu theo Mới nhất, và bài đầu theo Đọc nhiều khi có (cần ảnh cỡ thẻ lớn).
  const topRead = mostRead ? sortByOrder(posts, mostRead)[0]?.slug : undefined;
  const ghost = await readFile(path.join(process.cwd(), 'public/ghost-x.svg'), 'utf8');
  return (
    <BlogBrowser
      locale={locale}
      title={title}
      decor={
        <div
          aria-hidden="true"
          className={styles.ghost}
          dangerouslySetInnerHTML={{ __html: ghost }}
        />
      }
      cards={posts.map((p, i) => toCard(p, i === 0 || p.slug === topRead, locale))}
      mostRead={mostRead}
      chips={<TopicChips topics={topics} current={current} locale={locale} />}
      sidebar={
        <BlogSidebar
          locale={locale}
          topics={topics}
          total={total}
          recommended={recommended.map((p) => ({ slug: p.slug, title: p.title }))}
          social={social}
          {...(current ? { current } : {})}
        />
      }
    />
  );
}
