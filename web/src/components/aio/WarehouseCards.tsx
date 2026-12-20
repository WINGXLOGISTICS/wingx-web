import type { Warehouse } from '@/lib/sanity';
import { eyebrow, photoSrc, photoSrcSet } from '@/lib/warehouse-view';
import styles from './aio.module.css';
import type { Locale } from '@/lib/i18n/locales';
import { localizedWarehousePath } from '@/lib/i18n/routes';

/** Thẻ kho nhỏ (ảnh trái, chữ phải), lấy từ Sanity. */
export function WarehouseCards({
  warehouses,
  locale = 'en',
}: {
  warehouses: Warehouse[];
  locale?: Locale;
}) {
  return (
    <ul className={`g3 ${styles.cards}`}>
      {warehouses.map((w) => {
        const photo = w.photos[0];
        return (
          <li key={w.slug}>
            <a className={styles.card} href={localizedWarehousePath(w.slug, locale)}>
              {photo ? (
                <img
                  src={photoSrc(photo.url, 240)}
                  srcSet={photoSrcSet(photo.url, [240, 360])}
                  sizes="120px"
                  alt={photo.alt}
                  width={120}
                  height={104}
                  loading="lazy"
                />
              ) : (
                <span className={styles.noPhoto} />
              )}
              <span className={styles.cardText}>
                <span className={`tag ${styles.code}`}>{eyebrow(w)}</span>
                <b>{w.name}</b>
                {w.short && <span className={styles.short}>{w.short}</span>}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
