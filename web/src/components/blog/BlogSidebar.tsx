import { blog } from '@/content/blog';
import { routes } from '@/content/home';
import { topicPath, type TopicCount } from '@/lib/blog';
import styles from './blog.module.css';

interface Props {
  topics: TopicCount[];
  /** Slug chủ đề đang xem; không có ở /blog/. */
  current?: string;
  total: number;
}

export function BlogSidebar({ topics, current, total }: Props) {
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
    </>
  );
}
