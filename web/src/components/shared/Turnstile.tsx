'use client';

import { useEffect, useRef } from 'react';
import type { Locale } from '@/lib/i18n/locales';
import {
  loadTurnstile,
  turnstileOptions,
  turnstileSiteKey,
  type TurnstileApi,
} from '@/lib/turnstile';

/** Khóa site công khai, gắn lúc build theo môi trường (GitHub variable TURNSTILE_SITE_KEY). */
const SITE_KEY = turnstileSiteKey(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
const win = () => window as unknown as { turnstile?: TurnstileApi };

/**
 * Widget Cloudflare Turnstile (SPEC R18 mục 10), đặt bên trong <form>: widget tự thêm ô ẩn
 * `cf-turnstile-response` nên FormData gửi kèm mã. Script chỉ tải khi component này hiện ra.
 * Chưa có khóa site thì không vẽ gì; máy chủ chưa có khóa bí mật cũng bỏ qua bước kiểm tra.
 * Đổi `resetKey` (sau khi gửi lỗi) để lấy mã mới: mỗi mã chỉ dùng được 1 lần.
 */
export function Turnstile({
  locale,
  resetKey = 0,
  className,
}: {
  locale: Locale;
  resetKey?: number;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);

  useEffect(() => {
    const el = box.current;
    if (!SITE_KEY || !el) return;
    let alive = true;
    loadTurnstile(document, win())
      .then((api) => {
        if (alive) widget.current = api.render(el, turnstileOptions(SITE_KEY, locale));
      })
      // Script không tải được (mạng chặn): form vẫn gửi, máy chủ trả lỗi kèm email.
      .catch(() => {});
    return () => {
      alive = false;
      if (widget.current) win().turnstile?.remove(widget.current);
      widget.current = undefined;
    };
  }, [locale]);

  useEffect(() => {
    if (resetKey === 0 || !widget.current) return;
    win().turnstile?.reset(widget.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;
  return <div ref={box} className={className} data-turnstile="" />;
}
