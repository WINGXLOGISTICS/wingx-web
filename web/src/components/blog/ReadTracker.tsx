'use client';

import { useEffect } from 'react';
import { readDone, track } from '@/lib/analytics';

/** Gửi blog_read một lần khi khách đọc tới 75% bài (SPEC R12 Đợt 2). Không vẽ gì. */
export function ReadTracker({ slug }: { slug: string }) {
  useEffect(() => {
    let sent = false;
    const check = () => {
      if (sent) return;
      const doc = document.documentElement;
      if (readDone(window.scrollY, window.innerHeight, doc.scrollHeight)) {
        sent = true;
        track('blog_read', { slug });
        window.removeEventListener('scroll', check);
      }
    };
    window.addEventListener('scroll', check, { passive: true });
    // Khách có thể đã cuộn trước khi trang chạy JavaScript.
    check();
    return () => window.removeEventListener('scroll', check);
  }, [slug]);
  return null;
}
