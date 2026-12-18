'use client';

import { useEffect, useState } from 'react';
import styles from './post.module.css';

interface Props {
  label: string;
  items: { id: string; text: string }[];
}

/** Mục lục bên trái (SPEC R9): đánh dấu mục đang đọc. Tắt JavaScript vẫn là danh sách link. */
export function PostToc({ label, items }: Props) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const targets = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        // Mục cuối cùng đã đi qua nửa trên màn hình là mục đang đọc.
        const passed = targets.filter(
          (t) => t.getBoundingClientRect().top < window.innerHeight * 0.35,
        );
        const current = passed[passed.length - 1] ?? targets[0];
        if (current && entries.length) setActive(current.id);
      },
      { rootMargin: '0px 0px -65% 0px' },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className={styles.toc} aria-label={label}>
      <p className="tag">{label}</p>
      <ol>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={i.id === active ? 'location' : undefined}>
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
