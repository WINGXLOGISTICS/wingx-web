import { blogText } from '@/content/blog';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath } from '@/lib/i18n/routes';
import { postPath, topicPath, type TopicCount } from '@/lib/blog';
import { FollowBox } from './FollowBox';
import styles from './blog.module.css';

interface Props {
  topics: TopicCount[];
  /** Slug chủ đề đang xem; không có ở /blog/. */
  current?: string;
  total: number;
  /** Bài gợi ý của bài mới nhất, tối đa 3. */
  recommended: { slug: string; title: string }[];
  /** Link LinkedIn, Facebook cho khung Follow (SPEC R16 mục 8). */
  social?: { label: string; href: string }[];
  locale?: Locale;
}

export function BlogSidebar({
  topics,
  current,
  total,
  recommended,
  social = [],
  locale = 'en',
}: Props) {
  const blog = blogText[locale];
  return (
    <>
      <nav className={`${styles.box} ${styles.topicsBox}`} aria-labelledby="blog-topics">
        <h2 id="blog-topics" className={styles.boxTitle}>
          {blog.topics}
        </h2>
        <ul className={styles.topics}>
          {current && (
            <li>
              <a href={localizedPath('blog', locale)}>
                <span>{blog.allPosts}</span>
                <span className="tag">{total}</span>
              </a>
            </li>
          )}
          {topics.map((t) => (
            <li key={t.slug}>
              <a
                href={topicPath(t.slug, locale)}
                aria-current={t.slug === current ? 'page' : undefined}
              >
                <span>{t[locale]}</span>
                <span className="tag">{t.count}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={`${styles.box} ${styles.cta}`}>
        <h2 className={styles.boxTitle}>{blog.cta.title}</h2>
        <p className="muted">{blog.cta.body}</p>
        <a className="btn" href={localizedPath('quote', locale)}>
          {blog.cta.button}
        </a>
      </div>
      <FollowBox links={social} locale={locale} />
      {recommended.length > 0 && (
        <nav className={styles.box} aria-labelledby="blog-recommended">
          <h2 id="blog-recommended" className={styles.boxTitle}>
            {blog.recommended}
          </h2>
          <ol className={styles.picks}>
            {recommended.map((p, i) => (
              <li key={p.slug}>
                <span className="tag" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <a href={postPath(p.slug, locale)}>{p.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </>
  );
}
