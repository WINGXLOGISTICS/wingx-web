import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import { contentHref } from '@/lib/i18n/routes';
import { parseStory, type StoryInline, type WarehouseStory } from '@/lib/warehouse-story';
import styles from './warehouse.module.css';

/** Phần giới thiệu riêng của kho (SPEC R23), dưới ảnh. `gloss`: từ viết tắt trong tiêu đề, viết đủ. */
export function Story({
  story,
  gloss,
  locale,
}: {
  story: WarehouseStory;
  gloss: string | null;
  locale: Locale;
}) {
  const { readMore } = warehouseText[locale].detail;
  return (
    <section aria-labelledby="story" className={`wrap ${styles.story}`}>
      {/* Dòng thuật ngữ đứng trước trong mã (lần đầu viết đủ, R14 mục 8), hiện ngay dưới tiêu đề. */}
      <div className={styles.storyHead}>
        {gloss && <p className={`muted ${styles.gloss}`}>{gloss}</p>}
        <h2 id="story" className={styles.storyTitle}>
          {story.title}
        </h2>
      </div>
      <div className={styles.storyBody}>
        <Text text={story.intro} locale={locale} />
        {story.sections.map((s) => (
          <div key={s.heading}>
            <h3 className={styles.storySub}>{s.heading}</h3>
            <Text text={s.body} locale={locale} />
          </div>
        ))}
      </div>
      {story.readMore.length > 0 && (
        <nav aria-labelledby="read-more" className={styles.readMore}>
          <p id="read-more" className={`muted ${styles.readMoreLabel}`}>
            {readMore}
          </p>
          <ul>
            {story.readMore.map((r) => (
              <li key={r.href}>
                <a href={r.href}>{r.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </section>
  );
}

function Text({ text, locale }: { text: string | null; locale: Locale }) {
  return parseStory(text).map((b, i) =>
    b.type === 'ul' ? (
      <ul key={i}>
        {b.lines.map((line, j) => (
          <li key={j}>
            <Line parts={line} locale={locale} />
          </li>
        ))}
      </ul>
    ) : (
      <p key={i}>
        <Line parts={b.lines[0]!} locale={locale} />
      </p>
    ),
  );
}

function Line({ parts, locale }: { parts: StoryInline[]; locale: Locale }) {
  return parts.map((p, i) =>
    typeof p === 'string' ? (
      p
    ) : (
      <a key={i} href={contentHref(p.href, locale)}>
        {p.text}
      </a>
    ),
  );
}
