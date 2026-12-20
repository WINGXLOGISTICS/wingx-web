import type { CSSProperties } from 'react';
import type { Stat } from '@/lib/sanity';
import { formatNumber } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import styles from './shared.module.css';

/**
 * Dải số liệu (số đếm chạy). Chỉ nhận số đã có nguồn và ngày trong Sanity;
 * không có số nào thì không hiện gì (quy tắc số liệu).
 */
export function Stats({
  stats,
  className,
  locale = 'en',
}: {
  stats: Stat[];
  className?: string | undefined;
  locale?: Locale;
}) {
  if (stats.length === 0) return null;
  return (
    <dl className={`${styles.stats} ${className ?? ''}`}>
      {stats.map((s) => (
        <div key={s.label}>
          <dt className={styles.statLabel}>{s.label}</dt>
          <dd className={`mono ${styles.statValue}`}>
            <span className="cnt" style={{ '--to': s.value } as CSSProperties}>
              <span className="cnt-t">{formatNumber(s.value, locale)}</span>
            </span>
            {s.unit}
          </dd>
        </div>
      ))}
    </dl>
  );
}
