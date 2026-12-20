'use client';

import { useEffect, useRef, useState } from 'react';
import { quoteText } from '@/content/quote';
import type { Locale } from '@/lib/i18n/locales';
import { isQuotePath } from '@/lib/quote-link';
import dialog from '@/components/shared/dialog.module.css';
import { QuoteForm, type WarehouseOption } from './QuoteForm';

/**
 * Popup báo giá (SPEC R18 mục 8). Mọi link tới trang báo giá (quoteHref, có ?service=…) mở popup
 * ngay trên trang đang xem, với đúng form của link. Không có JavaScript: link vẫn mở trang báo giá.
 * Trên chính trang báo giá thì không mở popup. Mỗi lần mở dựng form mới, không giữ lựa chọn cũ.
 */
export function QuoteDialog({
  locale,
  warehouses,
  hotline,
  privacyHref,
}: {
  locale: Locale;
  warehouses: WarehouseOption[];
  hotline: string | null;
  privacyHref: string | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // search: lựa chọn của link vừa bấm; n: lần mở, làm key để form dựng lại từ đầu.
  const [open, setOpen] = useState<{ search: string; n: number } | null>(null);
  const { quote } = quoteText[locale];

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download'))
        return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || !isQuotePath(url.pathname)) return;
      if (isQuotePath(window.location.pathname)) return;
      e.preventDefault();
      opener.current = link;
      setOpen((o) => ({ search: url.search, n: (o?.n ?? 0) + 1 }));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    if (!el.open) el.showModal();
    // Khóa cuộn trang phía sau khi popup mở.
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = before;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={dialog.dialog}
      aria-labelledby="quote-dialog-title"
      onClose={() => {
        setOpen(null);
        // Trả focus về nút đã bấm (nếu nút còn hiện, ví dụ menu mobile đã đóng thì thôi).
        if (opener.current?.checkVisibility()) opener.current.focus();
      }}
      onClick={(e) => {
        // Bấm vào nền tối (chính phần tử dialog, ngoài khung) thì đóng.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      {open && (
        <div className={dialog.dialogBody}>
          <button type="button" className={dialog.close} onClick={() => ref.current?.close()}>
            {quote.close}
          </button>
          <h2 id="quote-dialog-title" className="h2">
            {quote.eyebrow}
          </h2>
          <QuoteForm
            key={open.n}
            locale={locale}
            warehouses={warehouses}
            hotline={hotline}
            privacyHref={privacyHref}
            search={open.search}
          />
        </div>
      )}
    </dialog>
  );
}
