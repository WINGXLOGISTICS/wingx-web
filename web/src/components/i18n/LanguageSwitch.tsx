'use client';

import { usePathname } from 'next/navigation';
import type { MouseEvent } from 'react';
import { localeOfPath, counterpartPath } from '@/lib/i18n/routes';
import styles from './LanguageSwitch.module.css';

// Nút EN | VI (SPEC R14 mục 2): sang đúng trang tương ứng, không tự chuyển theo trình duyệt.
// Link thường (tải lại trang) để <html lang> luôn đúng; chạy cả khi không có JavaScript.
export function LanguageSwitch({
  posts,
  className,
}: {
  /** Slug bài → slug bản dịch, đủ hai chiều. */
  posts: Readonly<Record<string, string>>;
  className?: string | undefined;
}) {
  const path = usePathname() ?? '/';
  const href = counterpartPath(path, { posts, fallback: true });
  if (!href) return null;
  const current = localeOfPath(path);
  const target = current === 'en' ? 'vi' : 'en';
  // Giữ tham số trên địa chỉ (ví dụ dịch vụ, kho đã chọn ở trang báo giá).
  const keepQuery = (e: MouseEvent<HTMLAnchorElement>) => {
    if (window.location.search) e.currentTarget.href = href + window.location.search;
  };
  return (
    <a
      href={href}
      hrefLang={target}
      lang={target}
      onClick={keepQuery}
      className={`${styles.switch} ${className ?? ''}`}
    >
      {/* Tên cho trình đọc màn hình chứa đúng chữ hiển thị (WCAG 2.5.3), nên không dùng aria-label. */}
      <span aria-current={current === 'en' ? 'true' : undefined}>EN</span>
      <span aria-hidden="true">|</span>
      <span aria-current={current === 'vi' ? 'true' : undefined}>VI</span>
      <span className="visually-hidden">
        {target === 'vi' ? ', xem bằng tiếng Việt' : ', view in English'}
      </span>
    </a>
  );
}
