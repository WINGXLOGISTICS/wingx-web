'use client';

import { usePathname } from 'next/navigation';
import type { ComponentType, MouseEvent } from 'react';
import { localeOfPath, counterpartPath } from '@/lib/i18n/routes';
import type { Locale } from '@/lib/i18n/locales';
import styles from './LanguageSwitch.module.css';

// Nút đổi ngôn ngữ bằng cờ Việt Nam và Vương quốc Anh (SPEC R14 mục 2, R18 mục 2): sang đúng trang
// tương ứng, không tự chuyển theo trình duyệt. Link thường (tải lại trang) để <html lang> luôn đúng;
// chạy cả khi không có JavaScript. Cờ đang xem đậm, cờ kia mờ; chữ ẩn đọc cho trình đọc màn hình.
// Bản gọn (đến 1080 px, cạnh nút ba gạch, R18 mục 2 Nhi thêm 20/12/2026): chỉ cờ và mã của ngôn ngữ
// sẽ chuyển sang, đọc thành hành động "Switch to English" / "Chuyển sang tiếng Việt".

function FlagVn() {
  return (
    <svg viewBox="0 0 30 20" width="24" height="16" aria-hidden="true" focusable="false">
      <rect width="30" height="20" fill="#DA251D" />
      <path
        fill="#FFFF00"
        d="M15 4l1.76 5.41h5.69l-4.6 3.35 1.75 5.41L15 14.82l-4.6 3.35 1.75-5.41-4.6-3.35h5.69z"
      />
    </svg>
  );
}

function FlagGb() {
  return (
    <svg
      viewBox="0 0 60 30"
      width="24"
      height="16"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
    >
      <clipPath id="lang-gb-c">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path
        d="M0,0 L60,30 M60,0 L0,30"
        clipPath="url(#lang-gb-c)"
        stroke="#C8102E"
        strokeWidth="4"
      />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

const FLAGS: Record<Locale, ComponentType> = { vi: FlagVn, en: FlagGb };
const NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };
const CODES: Record<Locale, string> = { vi: 'VI', en: 'EN' };
// Tên đọc bắt đầu bằng chữ đang hiện ("EN" / "VI") để người dùng giọng nói gọi đúng nút (WCAG 2.5.3).
const SWITCH_TO: Record<Locale, string> = { vi: 'Chuyển sang tiếng Việt', en: 'Switch to English' };

export function LanguageSwitch({
  posts,
  className,
  compact = false,
}: {
  /** Slug bài → slug bản dịch, đủ hai chiều. */
  posts: Readonly<Record<string, string>>;
  className?: string | undefined;
  /** Bản gọn cạnh nút ba gạch: cờ và mã của ngôn ngữ đích. */
  compact?: boolean;
}) {
  const path = usePathname() ?? '/';
  const href = counterpartPath(path, { posts, fallback: true });
  if (!href) return null;
  const current = localeOfPath(path);
  const target: Locale = current === 'en' ? 'vi' : 'en';
  // Giữ tham số trên địa chỉ (ví dụ dịch vụ, kho đã chọn ở trang báo giá).
  const keepQuery = (e: MouseEvent<HTMLAnchorElement>) => {
    if (window.location.search) e.currentTarget.href = href + window.location.search;
  };
  if (compact) {
    const Flag = FLAGS[target];
    return (
      <a
        href={href}
        hrefLang={target}
        lang={target}
        onClick={keepQuery}
        className={`${styles.switch} ${styles.compact} ${className ?? ''}`}
        data-lang-switch
      >
        <span className={styles.flag} data-current>
          <Flag />
        </span>
        <span>{CODES[target]}</span>
        <span className="visually-hidden">{`: ${SWITCH_TO[target]}`}</span>
      </a>
    );
  }
  return (
    <a
      href={href}
      hrefLang={target}
      lang={target}
      onClick={keepQuery}
      title={NAMES[target]}
      className={`${styles.switch} ${className ?? ''}`}
      data-lang-switch
    >
      {(['vi', 'en'] as const).map((l) => {
        const Flag = FLAGS[l];
        return (
          <span key={l} className={styles.flag} data-current={l === current || undefined}>
            <Flag />
          </span>
        );
      })}
      <span className="visually-hidden">{NAMES[target]}</span>
    </a>
  );
}
