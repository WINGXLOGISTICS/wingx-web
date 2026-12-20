import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { PostSummary, TopicCount } from '@/lib/blog';
import type { Locale } from '@/lib/i18n/locales';
import { BlogBrowser } from './BlogBrowser';
import { BlogSidebar } from './BlogSidebar';
import { toCard } from './cards';
import styles from './blog.module.css';

interface Props {
  title: string;
  posts: PostSummary[];
  topics: TopicCount[];
  current?: string;
  total: number;
  recommended: PostSummary[];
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
  locale = 'en',
}: Props) {
  // Ghost X nhúng thẳng lúc build, như trang Home.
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
      cards={posts.map((p, i) => toCard(p, i === 0, locale))}
      sidebar={
        <BlogSidebar
          locale={locale}
          topics={topics}
          total={total}
          recommended={recommended.map((p) => ({ slug: p.slug, title: p.title }))}
          {...(current ? { current } : {})}
        />
      }
    />
  );
}
