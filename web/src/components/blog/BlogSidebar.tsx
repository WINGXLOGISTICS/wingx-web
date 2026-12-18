import { blog } from '@/content/blog';
import { routes } from '@/content/home';
import { postPath, topicPath, type TopicCount } from '@/lib/blog';
import styles from './blog.module.css';

interface Props {
  topics: TopicCount[];
  /** Slug chủ đề đang xem; không có ở /blog/. */
  current?: string;
  total: number;
  /** Bài gợi ý của bài mới nhất, tối đa 3. */
  recommended: { slug: string; title: string }[];
}

export function BlogSidebar({ topics, current, total, recommended }: Props) {
  return (
    <>
      <nav className={styles.box} aria-labelledby="blog-topics">
        <h2 id="blog-topics" className={styles.boxTitle}>
          {blog.topics}
        </h2>
        <ul className={styles.topics}>
          {current && (
            <li>
              <a href={routes.blog}>
                <span>{blog.allPosts}</span>
                <span className="tag">{total}</span>
              </a>
            </li>
          )}
          {topics.map((t) => (
            <li key={t.slug}>
              <a href={topicPath(t.slug)} aria-current={t.slug === current ? 'page' : undefined}>
                <span>{t.en}</span>
                <span className="tag">{t.count}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={`${styles.box} ${styles.cta}`}>
        <h2 className={styles.boxTitle}>{blog.cta.title}</h2>
        <p className="muted">{blog.cta.body}</p>
        <a className="btn" href={routes.quote}>
          {blog.cta.button}
        </a>
      </div>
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
                <a href={postPath(p.slug)}>{p.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </>
  );
}
