'use client';

import { useState } from 'react';
import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import { localizedWarehousePath } from '@/lib/i18n/routes';
import type { MapWarehouse } from '@/lib/sanity';
import { FULL_VIEW, clampView, mapTransform, zoomBy, type MapView } from '@/lib/map-view';
import styles from './WarehouseMap.module.css';

const ZOOM_STEP = 1.6;
const PIN_ZOOM = 3;

export function WarehouseMap({
  warehouses,
  art,
  locale,
}: {
  locale: Locale;
  warehouses: MapWarehouse[];
  /** Mã SVG của /home-map.svg, nhúng thẳng để chữ trên bản đồ dùng font của trang. */
  art: string;
}) {
  const { network } = homeText[locale];
  const ALL = network.regions[0]?.name ?? '';
  const [view, setView] = useState<MapView>(FULL_VIEW);
  const [selected, setSelected] = useState<string | null>(null);
  const [region, setRegion] = useState<string>(ALL);

  const pins = warehouses.flatMap((w) => {
    const pos = network.pins[w.code];
    return pos ? [{ ...w, ...pos }] : [];
  });
  const sel = pins.find((p) => p.code === selected) ?? null;

  return (
    <div className={styles.root}>
      <div className={styles.frame}>
        <div className={styles.layer} style={{ transform: mapTransform(view) }}>
          <div className={styles.art} dangerouslySetInnerHTML={{ __html: art }} />
          {pins.map((p) => (
            <button
              key={p.code}
              type="button"
              className={styles.pin}
              style={{ left: `${p.x / 5}%`, top: `${p.y / 4}%`, scale: `${1 / view.z}` }}
              aria-label={network.zoomTo(p.name, p.region)}
              aria-pressed={selected === p.code}
              onClick={() => {
                setView(clampView({ z: PIN_ZOOM, cx: p.x, cy: p.y }));
                setSelected(p.code);
                setRegion(p.chip);
              }}
            >
              <span className={styles.ring} aria-hidden="true" />
              <span className={styles.dot} />
              <span className={styles.tag} data-show={view.z >= 2} aria-hidden="true">
                {p.code}
              </span>
            </button>
          ))}
        </div>

        <div className={`glass ${styles.card}`} aria-live="polite">
          <div className={styles.cardTitle}>
            {sel ? `${sel.code} ${sel.name} · ${sel.region}` : network.hint}
          </div>
          {sel && (
            <>
              {sel.short && <div className="muted">{sel.short}</div>}
              <a className="lk" href={localizedWarehousePath(sel.slug, locale)}>
                {network.viewWarehouse}
              </a>
            </>
          )}
        </div>

        <div className={styles.zoom}>
          <button
            type="button"
            aria-label={network.zoomIn}
            onClick={() => setView((v) => zoomBy(v, ZOOM_STEP))}
          >
            +
          </button>
          <button
            type="button"
            aria-label={network.zoomOut}
            onClick={() => {
              const next = zoomBy(view, 1 / ZOOM_STEP);
              setView(next);
              if (next.z === 1) setRegion(ALL);
            }}
          >
            −
          </button>
          <button
            type="button"
            aria-label={network.zoomAll}
            onClick={() => {
              setView(FULL_VIEW);
              setSelected(null);
              setRegion(ALL);
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" />
            </svg>
          </button>
        </div>
      </div>

      <div className={styles.chips} role="group" aria-label={network.filter}>
        {network.regions.map((r) => (
          <button
            key={r.name}
            type="button"
            className={styles.chip}
            aria-pressed={region === r.name}
            onClick={() => {
              setView(clampView({ z: r.z, cx: r.x, cy: r.y }));
              setRegion(r.name);
              setSelected(null);
            }}
          >
            {r.name}
          </button>
        ))}
      </div>

      <ul className={styles.legend} aria-label={network.legendLabel}>
        {network.legend.map((l, i) => (
          <li key={l}>
            <span className={styles[`key${i}`]} aria-hidden="true" />
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
}
