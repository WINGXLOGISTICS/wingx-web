import { topicBySlug } from '@wingx/blog';
import { homeText } from '@/content/home';
import { coverImage, type PostSummary } from '@/lib/blog';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath, postPath } from '@/lib/i18n/routes';
import styles from './home.module.css';

/**
 * 4 bài blog mới nhất (SPEC R16 mục 11, Nhi yêu cầu 20/12/2026). Ảnh bìa đã có chữ nên đặt ảnh ở
 * trên, chữ ở dưới, giữ nguyên tỉ lệ bìa 1200×630 để không cắt mất chữ. Cả thẻ bấm được.
 */
export function LatestInsights({ posts, locale }: { posts: PostSummary[]; locale: Locale }) {
  const { latest } = homeText[locale];
  return (
    <section
      id="latest-insights"
      className={`section ${styles.white}`}
      aria-labelledby="latest-insights-title"
    >
      <div className="wrap">
        <div className={`${styles.stack16} ${styles.titleGap}`}>
          <p className="eb">{latest.eyebrow}</p>
          <h2 id="latest-insights-title" className="h2">
            {latest.title}
          </h2>
        </div>
        <div className={styles.latestGrid}>
          {posts.map((p) => {
            const cover = p.cover && coverImage(p.cover.url, true);
            return (
              <article key={p.slug} className={styles.latestCard}>
                {cover && (
                  <span className={`zoom ${styles.latestCover}`}>
                    <img
                      src={cover.src}
                      srcSet={cover.srcSet}
                      sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 25vw"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                )}
                <p className={`tag ${styles.latestMeta}`}>
                  {topicBySlug(p.topic)?.[locale] ?? ''}
                  {' · '}
                  <time dateTime={p.publishedAt}>{formatDate(p.publishedAt, locale)}</time>
                </p>
                <h3>
                  <a href={postPath(p.slug, locale)}>{p.title}</a>
                </h3>
              </article>
            );
          })}
        </div>
        <p className={styles.latestAll}>
          <a className="btn btn-o" href={localizedPath('blog', locale)}>
            {latest.all}
          </a>
        </p>
      </div>
    </section>
  );
}
