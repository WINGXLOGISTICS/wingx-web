'use client';

import { useEffect, useState } from 'react';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import styles from './warehouse.module.css';

/**
 * Thanh "Get a quote" dính đáy trên điện thoại (SPEC R8 Đợt 2, mục 3). Chỉ trang kho.
 * Ẩn khi nút báo giá trong trang (#quote-cta) đang hiện, để không có 2 nút giống nhau cùng lúc.
 * Bấm thì dùng link của nút trong trang, nên mang theo diện tích, số tháng đang nhập.
 */
export function QuoteBar({
  name,
  href,
  locale = 'en',
}: {
  name: string;
  href: string;
  locale?: Locale;
}) {
  const { detail } = warehouseText[locale];
  const [show, setShow] = useState(false);

  useEffect(() => {
    const cta = document.getElementById('quote-cta');
    if (!cta) return;
    const io = new IntersectionObserver(([e]) => setShow(!e?.isIntersecting));
    io.observe(cta);
    return () => io.disconnect();
  }, []);

  return (
    <div
      role="region"
      aria-label={detail.quoteBar.label}
      className={styles.quoteBar}
      data-show={show}
      hidden={!show}
    >
      <span className={styles.quoteBarName}>{name}</span>
      <a
        className="btn"
        href={href}
        onClick={(e) => {
          const cta = document.getElementById('quote-cta') as HTMLAnchorElement | null;
          if (cta) e.currentTarget.href = cta.href;
        }}
      >
        {detail.quoteBar.cta}
      </a>
    </div>
  );
}

/** Kéo hàng chọn kho để kho đang xem nằm giữa (chỉ khi hàng cuộn ngang trên điện thoại). */
export function PickScroll({ navId }: { navId: string }) {
  useEffect(() => {
    const nav = document.getElementById(navId);
    const cur = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !cur || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
  }, [navId]);
  return null;
}
