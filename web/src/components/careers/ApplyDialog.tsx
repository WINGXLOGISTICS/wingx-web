'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from '@/components/shared/dialog.module.css';
import { useHydrated } from '@/components/shared/useHydrated';

// SPEC R15 mục 4: form ứng tuyển mở trong popup khi bấm nút Apply (Nhi đổi 20/12/2026).
// Mọi link "#apply" trên trang mở popup; địa chỉ có #apply mở sẵn. Không có JavaScript thì
// form nằm cuối trang: HTML dựng sẵn là <dialog open> không phải popup, trình bày như một khối của trang.
// Trước và sau khi JavaScript chạy phải là cùng một phần tử form. Dựng lại form là mất hết chữ và CV
// ứng viên đã điền trong lúc chờ mã trang tải (mạng chậm).

interface Props {
  title: string;
  intro: string;
  close: string;
  sectionClass: string;
  children: ReactNode;
}

export function ApplyDialog({ title, intro, close, sectionClass, children }: Props) {
  const hydrated = useHydrated();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // Ô ứng viên đang gõ dở trong form cuối trang lúc JavaScript bắt đầu chạy.
  const typing = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!hydrated) {
      // Chỉ tính ô trong form: địa chỉ có #apply làm trình duyệt focus vào chính <dialog>.
      const el = document.activeElement;
      const inside = el !== ref.current && ref.current?.contains(el);
      typing.current = inside && el instanceof HTMLElement ? el : null;
      return;
    }
    const open = (from: HTMLElement | null) => {
      opener.current = from;
      if (!ref.current?.open) ref.current?.showModal();
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href="#apply"]');
      if (!link) return;
      e.preventDefault();
      open(link);
    };
    document.addEventListener('click', onClick);
    if (window.location.hash === '#apply') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
      open(null);
    }
    // Đang gõ dở thì mở popup và để con trỏ ở đúng ô đó, không để form biến mất giữa chừng.
    if (typing.current) {
      open(null);
      typing.current.focus();
      typing.current = null;
    }
    return () => document.removeEventListener('click', onClick);
  }, [hydrated]);

  return (
    <dialog
      ref={ref}
      id="apply"
      // showModal() báo lỗi nếu còn thuộc tính open, nên bỏ đi ngay khi JavaScript chạy.
      open={!hydrated}
      className={hydrated ? styles.dialog : `${styles.inPage} ${sectionClass}`}
      aria-labelledby="apply-title"
      onClose={() => opener.current?.focus()}
      onClick={(e) => {
        // Bấm vào nền tối (chính phần tử dialog, ngoài khung) thì đóng.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className={hydrated ? styles.dialogBody : undefined}>
        {hydrated && (
          <button type="button" className={styles.close} onClick={() => ref.current?.close()}>
            {close}
          </button>
        )}
        <h2 id="apply-title" className="h2">
          {title}
        </h2>
        <p className="lead">{intro}</p>
        {children}
      </div>
    </dialog>
  );
}
