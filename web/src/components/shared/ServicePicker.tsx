'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { quoteHref } from '@/lib/quote-link';
import type { TransportService } from '@/lib/sanity';
import { serviceCta, serviceRows, serviceTitle } from '@/lib/transport-view';
import styles from './picker.module.css';
import type { Locale } from '@/lib/i18n/locales';

const TAGS = {
  en: { live: 'LIVE', soon: 'COMING SOON' },
  vi: { live: 'ĐANG CHẠY', soon: 'SẮP CÓ' },
} as const;

/**
 * Chọn dịch vụ vận tải (Transport, All in one). Tab theo mẫu ARIA, phím mũi tên để đổi.
 * Không có JavaScript: mọi khung chi tiết đều hiện (ẩn bằng lớp .js trên <html>).
 */
export function ServicePicker({
  services,
  page,
  label,
  reply,
  locale = 'en',
}: {
  locale?: Locale;
  services: TransportService[];
  page: 'transport' | 'all-in-one';
  label: string;
  reply?: string;
}) {
  const TAG = TAGS[locale];
  const id = useId();
  const [current, setCurrent] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(e: KeyboardEvent) {
    const last = services.length - 1;
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? current === last
          ? 0
          : current + 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? current === 0
            ? last
            : current - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    setCurrent(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className={styles.picker}>
      <div role="tablist" aria-label={label} aria-orientation="vertical" className={styles.tabs}>
        {services.map((s, i) => (
          <button
            key={s.code}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === current}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === current ? 0 : -1}
            className={styles.tab}
            onClick={() => setCurrent(i)}
            onKeyDown={onKey}
          >
            <img src={`/icons/wingx-${s.icon}-light.svg`} alt="" width={40} height={40} />
            <span className={styles.tabName}>{serviceTitle(s)}</span>
            <span className={`tag ${s.status === 'soon' ? 'muted' : styles.live}`}>
              {TAG[s.status]}
            </span>
          </button>
        ))}
      </div>
      {services.map((s, i) => (
        <div
          key={s.code}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          className={`${styles.panel} ${i === current ? '' : styles.inactive}`}
        >
          <div className={styles.panelHead}>
            <div className={styles.panelText}>
              <span className={`tag ${s.status === 'soon' ? 'muted' : styles.live}`}>
                {TAG[s.status]}
              </span>
              <h3 className={styles.panelTitle}>{serviceTitle(s)}</h3>
              {s.summary && <p className="lead">{s.summary}</p>}
            </div>
            <img src={`/icons/wingx-${s.icon}-light.svg`} alt="" width={80} height={80} />
          </div>
          <dl className={styles.rows}>
            {serviceRows(s, locale).map(([k, v]) => (
              <div key={k}>
                <dt className="eb">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.panelCta}>
            <a
              className="btn"
              href={quoteHref(
                {
                  service: page,
                  tr: s.status === 'live' ? s.code : undefined,
                },
                locale,
              )}
            >
              {serviceCta(s, page, locale)}
            </a>
            {reply && <span className="muted">{reply}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
