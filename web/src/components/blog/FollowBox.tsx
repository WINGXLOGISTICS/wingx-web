import { blogText } from '@/content/blog';
import type { Locale } from '@/lib/i18n/locales';
import styles from './blog.module.css';

interface Props {
  /** socialLinks(settings) của lib/footer.ts, cùng link chân trang. Rỗng thì ẩn khung. */
  links: { label: string; href: string }[];
  locale: Locale;
}

/**
 * Khung "Follow WingX Logistics" ở cột phải blog (SPEC R16 mục 8). Link chữ, không logo.
 * Lượt bấm được ContactClicks đếm thành contact_click (linkedin, facebook) như chân trang.
 */
export function FollowBox({ links, locale }: Props) {
  if (links.length === 0) return null;
  const text = blogText[locale].follow;
  return (
    <section className={styles.box} aria-labelledby="blog-follow">
      <h2 id="blog-follow" className={styles.boxTitle}>
        {text.title}
      </h2>
      <p className="muted">{text.body}</p>
      <p className={styles.followLinks}>
        {links.map((l) => (
          <a key={l.label} href={l.href} rel="noopener">
            {l.label}
          </a>
        ))}
      </p>
    </section>
  );
}
