'use client';

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import styles from '@/components/shared/dialog.module.css';

// SPEC R15 mục 4: form ứng tuyển mở trong popup khi bấm nút Apply (Nhi đổi 20/12/2026).
// Mọi link "#apply" trên trang mở popup; địa chỉ có #apply mở sẵn. Không có JavaScript thì
// form nằm cuối trang như cũ (máy chủ dựng phần <section>).

const noop = () => () => {};

interface Props {
  title: string;
  intro: string;
  close: string;
  sectionClass: string;
  children: ReactNode;
}

export function ApplyDialog({ title, intro, close, sectionClass, children }: Props) {
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!hydrated) return;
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
    return () => document.removeEventListener('click', onClick);
  }, [hydrated]);

  const body = (
    <>
      <h2 id="apply-title" className="h2">
        {title}
      </h2>
      <p className="lead">{intro}</p>
      {children}
    </>
  );

  if (!hydrated) {
    return (
      <section id="apply" className={sectionClass} aria-labelledby="apply-title">
        {body}
      </section>
    );
  }

  return (
    <dialog
      ref={ref}
      id="apply"
      className={styles.dialog}
      aria-labelledby="apply-title"
      onClose={() => opener.current?.focus()}
      onClick={(e) => {
        // Bấm vào nền tối (chính phần tử dialog, ngoài khung) thì đóng.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className={styles.dialogBody}>
        <button type="button" className={styles.close} onClick={() => ref.current?.close()}>
          {close}
        </button>
        {body}
      </div>
    </dialog>
  );
}
