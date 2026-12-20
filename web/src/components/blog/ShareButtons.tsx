'use client';

import { useEffect, useRef, useState } from 'react';
import { blogText } from '@/content/blog';
import { useHydrated } from '@/components/shared/useHydrated';
import { track } from '@/lib/analytics';
import type { Locale } from '@/lib/i18n/locales';
import { shareHref, withUtm, zaloMode, ZALO_OA_ID, ZALO_SDK, type ShareNetwork } from '@/lib/share';
import styles from './post.module.css';

interface Props {
  /** Địa chỉ tuyệt đối của bài. */
  url: string;
  title: string;
  slug: string;
  /** Đầu bài hay cuối bài (SPEC R16 mục 5, Nhi chốt 20/12/2026). */
  place: 'top' | 'bottom';
  locale: Locale;
}

/** Script Zalo chỉ tải khi có mã OA, một lần cho cả trang. */
function useZaloSdk(on: boolean) {
  useEffect(() => {
    if (!on || document.querySelector(`script[src="${ZALO_SDK}"]`)) return;
    const s = document.createElement('script');
    s.src = ZALO_SDK;
    s.async = true;
    document.body.appendChild(s);
  }, [on]);
}

/**
 * Hàng nút chia sẻ chữ: Facebook, LinkedIn, Zalo, Copy link. Không logo, không script bên thứ ba
 * (trừ khi điền ZALO_OA_ID). Tắt JavaScript thì chỉ còn Facebook, LinkedIn.
 */
export function ShareButtons({ url, title, slug, place, locale }: Props) {
  const text = blogText[locale].share;
  const hydrated = useHydrated();
  const official = zaloMode() === 'official';
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useZaloSdk(hydrated && official);
  useEffect(() => () => clearTimeout(timer.current), []);

  const sent = (network: ShareNetwork) => track('blog_share', { network, place, slug });
  const say = (msg: string) => {
    setStatus(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 3000);
  };
  const copy = async (value: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(value);
      say(msg);
    } catch {
      // Trình duyệt chặn sao chép: không báo đã sao chép.
    }
  };
  const zalo = async () => {
    sent('zalo');
    const link = withUtm(url, 'zalo');
    if (navigator.share) {
      try {
        await navigator.share({ title, url: link });
      } catch {
        // Khách đóng bảng chia sẻ.
      }
      return;
    }
    await copy(link, text.zaloCopied);
  };

  const heading = `share-${place}`;
  return (
    <section
      className={`${styles.share} ${place === 'top' ? styles.shareTop : styles.shareBottom}`}
      {...(place === 'top' ? { 'aria-label': text.top } : { 'aria-labelledby': heading })}
    >
      {place === 'bottom' && <h2 id={heading}>{text.title}</h2>}
      <ul>
        {(['facebook', 'linkedin'] as const).map((n) => (
          <li key={n}>
            <a href={shareHref(url, n)} target="_blank" rel="noopener" onClick={() => sent(n)}>
              {n === 'facebook' ? 'Facebook' : 'LinkedIn'}
            </a>
          </li>
        ))}
        {hydrated && (
          <>
            <li>
              {official ? (
                <span
                  className="zalo-share-button"
                  data-href={withUtm(url, 'zalo')}
                  data-oaid={ZALO_OA_ID}
                  data-customize="true"
                  role="button"
                  tabIndex={0}
                  onClick={() => sent('zalo')}
                >
                  Zalo
                </span>
              ) : (
                <button type="button" onClick={zalo}>
                  Zalo
                </button>
              )}
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  sent('copy');
                  void copy(url, text.copied);
                }}
              >
                {text.copy}
              </button>
            </li>
          </>
        )}
      </ul>
      <p className={styles.shareStatus} role="status" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
