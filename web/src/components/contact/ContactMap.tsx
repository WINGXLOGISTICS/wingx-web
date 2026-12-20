'use client';

import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@/components/shared/useHydrated';
import styles from './contact.module.css';

/**
 * Bản đồ tới văn phòng (SPEC R18 mục 3): khối tĩnh vẽ bằng CSS, không gọi máy chủ nào. Khung
 * Google Maps chỉ tải khi khách bấm "Mở Google Maps" (giữ tốc độ trang, không có cookie bên thứ ba
 * trước khi khách chọn). Tắt JavaScript: nút là link mở Google Maps ở tab mới.
 */
export function ContactMap({
  address,
  links,
  text,
}: {
  address: string;
  links: { open: string; embed: string };
  text: { label: string; open: string; frame: string; directions: string };
}) {
  const ready = useHydrated();
  const [on, setOn] = useState(false);
  const directions = useRef<HTMLAnchorElement>(null);
  // Nút biến mất khi khung hiện ra: đưa focus sang link chỉ đường để bàn phím không bị lạc.
  useEffect(() => {
    if (on) directions.current?.focus();
  }, [on]);

  return (
    <section className={styles.map} aria-label={text.label} data-map={on ? 'live' : 'static'}>
      {on ? (
        <iframe
          className={styles.frame}
          src={links.embed}
          title={text.frame}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <div className={styles.mapArt} aria-hidden="true">
          {/* Một ghim duy nhất: icon utility location (mặt nạ CSS), không dùng icon feature hai lớp. */}
          <span className={styles.pin} />
        </div>
      )}
      <div className={styles.mapBar}>
        <p>
          <b>WingX Logistics</b>
          <small>{address}</small>
        </p>
        {on ? (
          <a
            ref={directions}
            className="btn btn-o"
            href={links.open}
            target="_blank"
            rel="noopener"
          >
            {text.directions}
          </a>
        ) : ready ? (
          <button type="button" className="btn btn-o" onClick={() => setOn(true)}>
            {text.open}
          </button>
        ) : (
          <a className="btn btn-o" href={links.open} target="_blank" rel="noopener">
            {text.open}
          </a>
        )}
      </div>
    </section>
  );
}
