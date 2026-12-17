'use client';

import { useId, useState } from 'react';
import type { WarehousePriceTable } from '@wingx/pricing';
import { estimate, routes } from '@/content/home';
import { estimateLines } from '@/lib/estimate-view';
import type { MapWarehouse } from '@/lib/sanity';
import styles from './Estimate.module.css';

/** Ô ước tính giá kho. Trang chỉ hiện khối này khi Sanity có bảng giá đã xác nhận. */
export function Estimate({
  table,
  warehouses,
}: {
  table: WarehousePriceTable;
  warehouses: MapWarehouse[];
}) {
  const id = useId();
  const [code, setCode] = useState(
    warehouses.find((w) => w.code === estimate.defaults.warehouse)?.code ??
      warehouses[0]?.code ??
      '',
  );
  const [area, setArea] = useState(String(estimate.defaults.area));
  const [months, setMonths] = useState(String(estimate.defaults.months));
  const wh = warehouses.find((w) => w.code === code) ?? warehouses[0];
  const lines = estimateLines(
    table,
    { name: wh?.name ?? '', dangerousGoods: wh?.dangerousGoods ?? false },
    { area: Number(area) || 0, months: Number(months) || 0 },
  );

  return (
    <section id="estimate" className={`section ${styles.section}`}>
      <div className={`wrap g2 ${styles.grid}`}>
        <div className={styles.text}>
          <p className="eb">{estimate.eyebrow}</p>
          <h2 className="h2">{estimate.title}</h2>
          <p className={`lead ${styles.lead}`}>{estimate.lead}</p>
        </div>
        <form className={styles.box} onSubmit={(e) => e.preventDefault()}>
          <label className={styles.label} htmlFor={`${id}-wh`}>
            {estimate.warehouseLabel}
          </label>
          <select
            id={`${id}-wh`}
            className={styles.field}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          >
            {warehouses.map((w) => (
              <option key={w.code} value={w.code}>
                {w.code} {w.name}, {w.region}
              </option>
            ))}
          </select>
          <div className={`g2 ${styles.pair}`}>
            <div className={styles.col}>
              <label className={styles.label} htmlFor={`${id}-area`}>
                {estimate.areaLabel}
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
            </div>
            <div className={styles.col}>
              <label className={styles.label} htmlFor={`${id}-months`}>
                {estimate.monthsLabel}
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
            </div>
          </div>
          <output
            className={styles.result}
            htmlFor={`${id}-wh ${id}-area ${id}-months`}
            aria-live="polite"
          >
            <span className="muted">{lines.rateLine}</span>
            <span className={`mono mono-scan ${styles.total}`}>{lines.total}</span>
            <span className={`muted ${styles.per}`}>{lines.perLine}</span>
          </output>
          <a className="btn" href={routes.quote}>
            {estimate.cta}
          </a>
        </form>
      </div>
    </section>
  );
}
