'use client';

import { useState } from 'react';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import { localizedWarehousePath } from '@/lib/i18n/routes';
import type { Warehouse } from '@/lib/sanity';
import { matchLine, matchWarehouses, photoSrc } from '@/lib/warehouse-view';
import styles from './landing.module.css';

/** "What do you store?": chọn loại hàng, hiện kho nhận được. Không có JavaScript thì hiện kho hàng thường. */
export function Finder({ warehouses, locale }: { warehouses: Warehouse[]; locale: Locale }) {
  const { landing } = warehouseText[locale];
  const [type, setType] = useState<string>(landing.finder.kinds[0]?.type ?? 'general');
  const matches = matchWarehouses(warehouses, type);

  return (
    <div className={styles.finder}>
      <h2 className={styles.h3}>{landing.finder.title}</h2>
      <div className={styles.chips}>
        {landing.finder.kinds.map((k) => (
          <button
            key={k.type}
            type="button"
            className={styles.chip}
            aria-pressed={k.type === type}
            onClick={() => setType(k.type)}
          >
            {k.label}
          </button>
        ))}
      </div>
      <p className={`tag muted ${styles.count}`} aria-live="polite">
        {matchLine(matches.length, locale)}
      </p>
      <ul className={styles.matches}>
        {matches.map((w) => {
          const photo = w.photos[1] ?? w.photos[0];
          return (
            <li key={w.slug}>
              <a href={localizedWarehousePath(w.slug, locale)}>
                {photo && (
                  <img
                    src={photoSrc(photo.url, 120)}
                    alt=""
                    width={56}
                    height={44}
                    loading="lazy"
                  />
                )}
                <span className={styles.matchName}>
                  <b>{w.name}</b>
                  <span className="muted">{w.region}</span>
                </span>
                <span className={`tag ${styles.code}`}>{w.code}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
