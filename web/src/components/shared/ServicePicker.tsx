'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react';
import { quoteHref } from '@/lib/quote-link';
import type { TransportService } from '@/lib/sanity';
import { serviceCta, serviceRows, serviceTitle } from '@/lib/transport-view';
import styles from './picker.module.css';
import type { Locale } from '@/lib/i18n/locales';

const TAGS = {
  en: { live: 'LIVE', soon: 'COMING SOON' },
  vi: { live: 'ĐANG CHẠY', soon: 'SẮP CÓ' },
} as const;

// Từ khổ này trở xuống khối xếp dọc: chuyển sang dạng xổ xuống (SPEC R18 mục 27). Khớp picker.module.css.
const STACKED = '(max-width: 900px)';

function useStacked() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(STACKED);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(STACKED).matches,
    () => false,
  );
}

type Props = {
  locale?: Locale;
  services: TransportService[];
  page: 'transport' | 'all-in-one';
  label: string;
  reply?: string;
};

/**
 * Chọn dịch vụ vận tải (Transport, All in one), một nguồn dữ liệu, một cây DOM mỗi lúc.
 * Màn rộng: tab theo mẫu ARIA, phím mũi tên để đổi.
 * Tới 900 px: dạng xổ xuống, chi tiết mở ngay dưới dòng vừa bấm, mỗi lúc một mục (SPEC R18 mục 27).
 * Không có JavaScript: mọi khung chi tiết đều hiện (ẩn bằng lớp .js trên <html>).
 */
export function ServicePicker({ services, page, label, reply, locale = 'en' }: Props) {
  const TAG = TAGS[locale];
  const id = useId();
  const stacked = useStacked();
  // null: dạng xổ xuống đang đóng hết. Màn rộng thì coi như mục đầu.
  const [current, setCurrent] = useState<number | null>(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const toggled = useRef<number | null>(null);

  // Sau khi mở: chỉ cuộn khi dòng vừa bấm ra khỏi màn hình (mục phía trên vừa đóng lại).
  useEffect(() => {
    const i = toggled.current;
    toggled.current = null;
    const el = i === null ? null : tabs.current[i];
    if (!el) return;
    // Thanh menu dính ở trên: phần bị che tính theo scroll-padding-top của <html> (globals.css).
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const r = el.getBoundingClientRect();
    if (r.top < top || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'nearest' });
  }, [current]);

  const tag = (s: TransportService) => (
    <span className={`tag ${s.status === 'soon' ? 'muted' : styles.live}`}>{TAG[s.status]}</span>
  );

  const body = (s: TransportService) => (
    <>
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
          href={quoteHref({ service: page, tr: s.status === 'live' ? s.code : undefined }, locale)}
        >
          {serviceCta(s, page, locale)}
        </a>
        {reply && <span className="muted">{reply}</span>}
      </div>
    </>
  );

  const row = (s: TransportService) => (
    <>
      <img src={`/icons/wingx-${s.icon}-light.svg`} alt="" width={40} height={40} />
      <span className={styles.tabName}>{serviceTitle(s)}</span>
      {tag(s)}
    </>
  );

  if (stacked) {
    return (
      <div className={styles.accordion}>
        {services.map((s, i) => {
          const open = i === current;
          return (
            <div key={s.code} className={styles.item}>
              <button
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                id={`${id}-tab-${i}`}
                aria-expanded={open}
                aria-controls={`${id}-panel-${i}`}
                className={styles.tab}
                onClick={() => {
                  toggled.current = open ? null : i;
                  setCurrent(open ? null : i);
                }}
              >
                {row(s)}
                <span className={styles.chevron} aria-hidden="true" />
              </button>
              <div
                role="region"
                id={`${id}-panel-${i}`}
                aria-labelledby={`${id}-tab-${i}`}
                hidden={!open}
                className={styles.panel}
              >
                {s.summary && <p className="lead">{s.summary}</p>}
                {body(s)}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const selected = current ?? 0;

  function onKey(e: KeyboardEvent) {
    const last = services.length - 1;
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? selected === last
          ? 0
          : selected + 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? selected === 0
            ? last
            : selected - 1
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
            aria-selected={i === selected}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === selected ? 0 : -1}
            className={styles.tab}
            // Trước khi chạy JavaScript trên điện thoại: mục đầu, chi tiết, rồi các mục sau (khớp dạng xổ xuống).
            style={{ order: i === 0 ? 0 : 2 }}
            onClick={() => setCurrent(i)}
            onKeyDown={onKey}
          >
            {row(s)}
          </button>
        ))}
      </div>
      {services.map((s, i) => (
        <div
          key={s.code}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          className={`${styles.panel} ${i === selected ? '' : styles.inactive}`}
        >
          <div className={styles.panelHead}>
            <div className={styles.panelText}>
              {tag(s)}
              <h3 className={styles.panelTitle}>{serviceTitle(s)}</h3>
              {s.summary && <p className="lead">{s.summary}</p>}
            </div>
            <img src={`/icons/wingx-${s.icon}-light.svg`} alt="" width={80} height={80} />
          </div>
          {body(s)}
        </div>
      ))}
    </div>
  );
}
