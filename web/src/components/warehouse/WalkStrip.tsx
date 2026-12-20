'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import styles from './landing.module.css';

/**
 * Dải ảnh "Walk through every warehouse". Có chuột: 2 nút cuộn mỗi lần một thẻ, mờ khi tới đầu/cuối.
 * Màn cảm ứng: ẩn nút, giữ vuốt. SPEC R8 Đợt 4, mục 3.
 */
export function WalkStrip({
  count,
  children,
  locale = 'en',
}: {
  count: number;
  children: ReactNode;
  locale?: Locale;
}) {
  const { landing } = warehouseText[locale];
  const car = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = car.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const step = (dir: 1 | -1) => {
    const el = car.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * (first.offsetWidth + gap), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <>
      <div className={styles.walkHead}>
        <h2 className="h2">{landing.walk.title}</h2>
        <div className={styles.walkNav}>
          <span className={`tag muted ${styles.hintTouch}`}>{landing.walk.hint(count)}</span>
          <span className={`tag muted ${styles.hintPointer}`}>{landing.walk.count(count)}</span>
          <div className={styles.arrows}>
            <button
              type="button"
              className={styles.arrow}
              aria-label={landing.walk.prev}
              aria-controls="walk-strip"
              disabled={atStart}
              onClick={() => step(-1)}
            >
              <Chevron dir="left" />
            </button>
            <button
              type="button"
              className={styles.arrow}
              aria-label={landing.walk.next}
              aria-controls="walk-strip"
              disabled={atEnd}
              onClick={() => step(1)}
            >
              <Chevron dir="right" />
            </button>
          </div>
        </div>
      </div>
      <div
        ref={car}
        id="walk-strip"
        className={styles.car}
        role="region"
        aria-label={landing.walk.label}
        tabIndex={0}
        onScroll={update}
      >
        {children}
      </div>
    </>
  );
}

// Cùng nét chevron với nút "Our services" ở đầu trang.
function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
    </svg>
  );
}
