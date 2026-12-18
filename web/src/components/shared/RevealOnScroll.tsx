'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Gắn data-in cho mỗi khối trong <main> (trừ khối đầu) khi khối vào màn hình, một lần.
 * CSS trong styles/motion.css chạy hiệu ứng khi có data-in. SPEC R8 Đợt 4, mục 1.
 */
export function RevealOnScroll() {
  const pathname = usePathname();
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main > section:not(:first-of-type):not([data-in])'),
    );
    if (!('IntersectionObserver' in window)) {
      sections.forEach((s) => s.setAttribute('data-in', ''));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute('data-in', '');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
