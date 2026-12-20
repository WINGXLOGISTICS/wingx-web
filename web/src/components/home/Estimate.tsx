'use client';

import { useId, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import type { WarehousePriceTable } from '@wingx/pricing';
import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import { useFreshArea } from '@/components/warehouse/FreeSpace';
import { estimateLines, fieldError } from '@/lib/estimate-view';
import { quoteHref } from '@/lib/quote-link';
import type { MapWarehouse } from '@/lib/sanity';
import { warehouseLabel } from '@/lib/warehouse-label';
import styles from './Estimate.module.css';

/** Ô ước tính giá kho. Trang chỉ hiện khối này khi Sanity có bảng giá đã xác nhận. */
export function Estimate({
  table,
  warehouses,
  locale,
}: {
  locale: Locale;
  table: WarehousePriceTable;
  warehouses: (MapWarehouse & {
    availableArea?: number | null;
    availableAreaAsOf?: string | null;
  })[];
}) {
  const { estimate } = homeText[locale];
  const id = useId();
  // estimate_used: một lần mỗi lần tải trang (SPEC R12 Đợt 2).
  const used = useRef(false);
  const touch = () => {
    if (used.current) return;
    used.current = true;
    track('estimate_used');
  };
  const [code, setCode] = useState(
    warehouses.find((w) => w.code === estimate.defaults.warehouse)?.code ??
      warehouses[0]?.code ??
      '',
  );
  const [area, setArea] = useState(String(estimate.defaults.area));
  const [months, setMonths] = useState(String(estimate.defaults.months));
  const wh = warehouses.find((w) => w.code === code) ?? warehouses[0];
  const freshAvailable = useFreshArea(wh?.availableArea ?? null, wh?.availableAreaAsOf ?? null);
  const lines = estimateLines(
    table,
    {
      name: wh?.name ?? '',
      dangerousGoods: wh?.dangerousGoods ?? false,
      availableArea: freshAvailable,
    },
    { area: Number(area), months: Number(months) },
    'home',
    locale,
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
            onChange={(e) => {
              touch();
              setCode(e.target.value);
            }}
          >
            {warehouses.map((w) => (
              <option key={w.code} value={w.code}>
                {warehouseLabel(w)}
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
                onChange={(e) => {
                  touch();
                  setArea(e.target.value);
                }}
                {...fieldError(lines.areaError, `${id}-area-err`)}
              />
              {lines.areaError && (
                <span id={`${id}-area-err`} className={styles.err}>
                  {lines.areaError}
                </span>
              )}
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
                onChange={(e) => {
                  touch();
                  setMonths(e.target.value);
                }}
                {...fieldError(lines.monthsError, `${id}-months-err`)}
              />
              {lines.monthsError && (
                <span id={`${id}-months-err`} className={styles.err}>
                  {lines.monthsError}
                </span>
              )}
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
          <a
            className="btn"
            href={quoteHref(
              {
                service: 'warehouse',
                warehouse: wh?.slug,
                area: Number(area),
                months: Number(months),
              },
              locale,
            )}
          >
            {estimate.cta}
          </a>
        </form>
      </div>
    </section>
  );
}
