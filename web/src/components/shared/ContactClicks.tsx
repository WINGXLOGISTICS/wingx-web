'use client';

import { useEffect } from 'react';
import { contactPlace, contactType, track } from '@/lib/analytics';

/**
 * Đếm lượt bấm hotline, email, Zalo, LinkedIn, Facebook trên mọi trang (SPEC R12 Đợt 2, R18 mục 4).
 * `place` lấy từ thuộc tính data-contact-place của khối chứa link (float, footer, contact). Không vẽ gì.
 */
export function ContactClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      const channel = a ? contactType((a as HTMLAnchorElement).href) : null;
      if (!channel) return;
      const holder = a!.closest<HTMLElement>('[data-contact-place]');
      const place = contactPlace(holder?.dataset.contactPlace);
      track('contact_click', place ? { channel, place } : { channel });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
