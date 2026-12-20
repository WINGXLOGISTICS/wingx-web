'use client';

import { useId, useState } from 'react';
import type { WarehousePriceTable } from '@wingx/pricing';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import { useFreshArea } from '@/components/warehouse/FreeSpace';
import { estimateLines, fieldError } from '@/lib/estimate-view';
import { quoteHref } from '@/lib/quote-link';
import styles from './warehouse.module.css';

/**
 * Ô bên phải ảnh. Có bảng giá đã xác nhận thì tính giá; chưa có thì chỉ có nút báo giá
 * (SPEC R3, Chi tiết kho khối 3).
 */
export function WarehouseEstimate({
  table,
  warehouse,
  locale = 'en',
}: {
  locale?: Locale;
  table: WarehousePriceTable | null;
  warehouse: {
    slug: string;
    name: string;
    dangerousGoods: boolean;
    availableArea: number | null;
    availableAreaAsOf: string | null;
  };
}) {
  const { detail } = warehouseText[locale];
  const id = useId();
  const [area, setArea] = useState(String(detail.estimate.defaults.area));
  const [months, setMonths] = useState(String(detail.estimate.defaults.months));
  const freshAvailable = useFreshArea(warehouse.availableArea, warehouse.availableAreaAsOf);
  const lines =
    table &&
    estimateLines(
      table,
      { ...warehouse, availableArea: freshAvailable },
      { area: Number(area), months: Number(months) },
      'detail',
      locale,
    );

  return (
    <aside className={styles.side}>
      {lines && (
        <form className={styles.estimate} onSubmit={(e) => e.preventDefault()}>
          <h2 className={styles.estimateTitle}>{detail.estimate.title(warehouse.name)}</h2>
          <label className={styles.label} htmlFor={`${id}-area`}>
            {detail.estimate.area}
          </label>
          <input
            id={`${id}-area`}
            className={`${styles.field} mono`}
            type="number"
            inputMode="numeric"
            min={1}
            value={area}
            onChange={(e) => setArea(e.target.value)}
            {...fieldError(lines.areaError, `${id}-area-err`)}
          />
          {lines.areaError && (
            <span id={`${id}-area-err`} className={styles.err}>
              {lines.areaError}
            </span>
          )}
          <label className={styles.label} htmlFor={`${id}-months`}>
            {detail.estimate.months}
          </label>
          <input
            id={`${id}-months`}
            className={`${styles.field} mono`}
            type="number"
            inputMode="numeric"
            min={1}
            value={months}
            onChange={(e) => setMonths(e.target.value)}
            {...fieldError(lines.monthsError, `${id}-months-err`)}
          />
          {lines.monthsError && (
            <span id={`${id}-months-err`} className={styles.err}>
              {lines.monthsError}
            </span>
          )}
          <output className={styles.result} htmlFor={`${id}-area ${id}-months`} aria-live="polite">
            <span className="muted">{lines.rateLine}</span>
            <span className={`mono ${styles.total}`}>{lines.total}</span>
            <span className="muted">{lines.perLine}</span>
          </output>
          {lines.hasPrice && <p className={`muted ${styles.reply}`}>{detail.estimate.final}</p>}
        </form>
      )}
      <a
        id="quote-cta"
        className={`btn ${styles.cta}`}
        href={quoteHref(
          {
            service: 'warehouse',
            warehouse: warehouse.slug,
            ...(lines ? { area: Number(area), months: Number(months) } : {}),
          },
          locale,
        )}
      >
        {detail.estimate.cta}
      </a>
      <p className={`muted ${styles.reply}`}>{detail.estimate.reply}</p>
    </aside>
  );
}
