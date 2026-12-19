'use client';

import { useEffect } from 'react';
import { contactType, track } from '@/lib/analytics';

/** Đếm lượt bấm hotline, email, LinkedIn, Facebook trên mọi trang (SPEC R12 Đợt 2). Không vẽ gì. */
export function ContactClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      const type = a ? contactType((a as HTMLAnchorElement).href) : null;
      if (type) track('contact_click', { type });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
