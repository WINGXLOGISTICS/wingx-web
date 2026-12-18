'use client';

import { useId, useState } from 'react';
import type { WarehousePriceTable } from '@wingx/pricing';
import { routes } from '@/content/home';
import { detail } from '@/content/warehouse';
import { estimateLines } from '@/lib/estimate-view';
import styles from './warehouse.module.css';

/**
 * Ô bên phải ảnh. Có bảng giá đã xác nhận thì tính giá; chưa có thì chỉ có nút báo giá
 * (SPEC R3, Chi tiết kho khối 3).
 */
export function WarehouseEstimate({
  table,
  warehouse,
}: {
  table: WarehousePriceTable | null;
  warehouse: { name: string; dangerousGoods: boolean };
}) {
  const id = useId();
  const [area, setArea] = useState(String(detail.estimate.defaults.area));
  const [months, setMonths] = useState(String(detail.estimate.defaults.months));
  const lines =
    table &&
    estimateLines(
      table,
      warehouse,
      { area: Number(area) || 0, months: Number(months) || 0 },
      'detail',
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
          />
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
          />
          <output className={styles.result} htmlFor={`${id}-area ${id}-months`} aria-live="polite">
            <span className="muted">{lines.rateLine}</span>
            <span className={`mono ${styles.total}`}>{lines.total}</span>
            <span className="muted">{lines.perLine}</span>
          </output>
        </form>
      )}
      <a className={`btn ${styles.cta}`} href={routes.quote}>
        {detail.estimate.cta}
      </a>
      <p className={`muted ${styles.reply}`}>{detail.estimate.reply}</p>
    </aside>
  );
}
