import { topicBySlug } from '@wingx/blog';
import { Carousel } from '@/components/shared/Carousel';
import { homeText } from '@/content/home';
import { coverImage, type PostSummary } from '@/lib/blog';
import { formatDate } from '@/lib/i18n/format';
import { glossaryNote } from '@/lib/i18n/glossary';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath, postPath } from '@/lib/i18n/routes';
import styles from './home.module.css';

/**
 * Bài blog mới nhất (SPEC R16 mục 11, Nhi yêu cầu 20/12/2026). Ảnh bìa đã có chữ nên đặt ảnh ở
 * trên, chữ ở dưới, giữ nguyên tỉ lệ bìa 1200×630 để không cắt mất chữ. Cả thẻ bấm được.
 * Nhi duyệt 20/12/2026: dải thẻ cuộn ngang như trang kho (desktop 4 thẻ, nút mũi tên xem thêm),
 * nút "All posts" ở góc trên bên phải, ngang tiêu đề.
 */
export function LatestInsights({ posts, locale }: { posts: PostSummary[]; locale: Locale }) {
  const { latest } = homeText[locale];
  // Tên bài lấy từ Sanity, có thể có từ viết tắt (CFS...): viết đủ trước các thẻ (SPEC R14 mục 8).
  const note = locale === 'vi' ? glossaryNote(posts.map((p) => p.title)) : null;
  return (
    <section
      id="latest-insights"
      className={`section ${styles.white}`}
      aria-labelledby="latest-insights-title"
    >
      <div className={`wrap ${styles.latestWrap}`}>
        <Carousel
          id="latest-strip"
          label={latest.label}
          prev={latest.prev}
          next={latest.next}
          head={
            <div className={styles.stack16}>
              <p className="eb">{latest.eyebrow}</p>
              <h2 id="latest-insights-title" className="h2">
                {latest.title}
              </h2>
              {note && <p className={`muted ${styles.gloss}`}>{note}</p>}
            </div>
          }
          aside={
            <a className="btn btn-o" href={localizedPath('blog', locale)}>
              {latest.all}
            </a>
          }
          trackClass={styles.latestTrack}
        >
          {posts.map((p) => {
            const cover = p.cover && coverImage(p.cover.url, true);
            return (
              <article key={p.slug} className={styles.latestCard}>
                {cover && (
                  <span className={`zoom ${styles.latestCover}`}>
                    <img
                      src={cover.src}
                      srcSet={cover.srcSet}
                      sizes="(max-width: 600px) 85vw, (max-width: 1100px) 50vw, 25vw"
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
        </Carousel>
      </div>
    </section>
  );
}
