'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './carousel.module.css';

interface Props {
  /** id của dải thẻ, cho aria-controls của 2 nút. */
  id: string;
  /** Tên vùng dải thẻ cho trình đọc màn hình. */
  label: string;
  prev: string;
  next: string;
  /** Bên trái hàng đầu: tiêu đề. */
  head: ReactNode;
  /** Bên phải hàng đầu, trước 2 nút mũi tên (lời nhắc, link "All posts"). */
  aside?: ReactNode;
  /** Bề rộng cột và khe của dải thẻ, theo từng chỗ dùng. */
  trackClass?: string | undefined;
  children: ReactNode;
}

/**
 * Dải thẻ cuộn ngang có scroll-snap (SPEC R8 Đợt 4, mục 3): trang kho "Walk through every
 * warehouse" và trang chủ "Latest insights" (Nhi duyệt 20/12/2026). Có chuột: 2 nút cuộn mỗi lần
 * một thẻ, mờ khi tới đầu/cuối. Màn cảm ứng: ẩn nút, giữ vuốt. Nút mờ dùng aria-disabled để focus
 * bàn phím không bị mất khi tới đầu/cuối.
 */
export function Carousel({ id, label, prev, next, head, aside, trackClass, children }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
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
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first || (dir < 0 ? atStart : atEnd)) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * (first.offsetWidth + gap), behavior: reduce ? 'auto' : 'smooth' });
  };

  const arrow = (dir: 1 | -1) => {
    const off = dir < 0 ? atStart : atEnd;
    return (
      <button
        type="button"
        className={styles.arrow}
        aria-label={dir < 0 ? prev : next}
        aria-controls={id}
        aria-disabled={off}
        onClick={() => step(dir)}
      >
        <Chevron dir={dir < 0 ? 'left' : 'right'} />
      </button>
    );
  };

  return (
    <>
      <div className={styles.head}>
        {head}
        <div className={styles.nav}>
          {aside}
          <div className={styles.arrows}>
            {arrow(-1)}
            {arrow(1)}
          </div>
        </div>
      </div>
      <div
        ref={track}
        id={id}
        className={`${styles.track} ${trackClass ?? ''}`}
        role="region"
        aria-label={label}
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
