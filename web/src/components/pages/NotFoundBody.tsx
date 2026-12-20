import Link from 'next/link';
import styles from '@/components/not-found/not-found.module.css';
import { notFoundText } from '@/content/not-found';
import type { Locale } from '@/lib/i18n/locales';

/** Thân trang 404, dùng chung cho /404.html và /vi/404/ (SPEC R14 mục 1). */
export function NotFoundBody({ locale }: { locale: Locale }) {
  const page = notFoundText[locale];
  return (
    <section className={`wrap ${styles.page}`}>
      <h1 className={styles.h1}>{page.title}</h1>
      <p className="lead">{page.lead}</p>
      <div className={styles.actions}>
        {page.links.map((l) => (
          <Link key={l.href} href={l.href} className={l.primary ? 'btn' : 'btn btn-o'}>
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
