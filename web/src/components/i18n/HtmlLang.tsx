'use client';

import { useEffect } from 'react';
import type { Locale } from '@/lib/i18n/locales';

// <html lang> trong file HTML do scripts/html-lang.mjs ghi lúc build (SPEC R14 mục 5).
// Component này giữ cho đúng khi chuyển trang phía trình duyệt (vd. bấm logo).
export function HtmlLang({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
