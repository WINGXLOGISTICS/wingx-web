'use client';

import { useEffect, useState } from 'react';
import { readDone, track } from '@/lib/analytics';
import { readProgress } from '@/lib/blog';
import styles from './post.module.css';

interface Props {
  slug: string;
  /** id của thân bài cho thanh tiến độ. */
  bodyId: string;
  /** id phần tử bên trong khối cuối cùng tính vào thanh (tiêu đề Nguồn); không có thì hết thân bài. */
  endId: string;
}

/**
 * Một lần lắng nghe cuộn cho hai việc: gửi blog_read khi đọc tới 75% trang (SPEC R12 Đợt 2, cách
 * tính giữ nguyên) và thanh tiến độ đọc theo thân bài (SPEC R16 mục 9). Tắt JavaScript thì không
 * có thanh; thanh chỉ để trang trí nên aria-hidden.
 */
export function ReadTracker({ slug, bodyId, endId }: Props) {
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    let sent = false;
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      if (!sent && readDone(window.scrollY, window.innerHeight, doc.scrollHeight)) {
        sent = true;
        track('blog_read', { slug });
      }
      const body = document.getElementById(bodyId);
      if (!body) return;
      const end = document.getElementById(endId)?.parentElement ?? body;
      const y = window.scrollY;
      const top = body.getBoundingClientRect().top + y;
      const bottom = end.getBoundingClientRect().bottom + y;
      setProgress(readProgress(y, window.innerHeight, top, bottom));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    // Khách có thể đã cuộn trước khi trang chạy JavaScript.
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [slug, bodyId, endId]);

  if (progress === null) return null;
  return (
    <div className={styles.progress} aria-hidden="true">
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
