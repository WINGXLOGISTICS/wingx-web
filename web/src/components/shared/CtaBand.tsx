import type { Locale } from '@/lib/i18n/locales';
import { localizedPath } from '@/lib/i18n/routes';
import styles from './shared.module.css';

/** Dải kêu gọi cuối trang (Transport, About us). */
export function CtaBand({
  title,
  lead,
  cta,
  locale = 'en',
}: {
  title: string;
  lead: string;
  cta: string;
  locale?: Locale;
}) {
  return (
    <section className={styles.bandWrap}>
      <div className="wrap">
        <div className={styles.band}>
          <div className={styles.bandText}>
            <h2 className="h2">{title}</h2>
            <p className={`lead ${styles.bandLead}`}>{lead}</p>
          </div>
          <a className="btn" href={localizedPath('quote', locale)}>
            {cta}
          </a>
        </div>
      </div>
    </section>
  );
}
