'use client';

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { ShareIcon } from '@/components/blog/ShareIcons';
import { useHydrated } from './useHydrated';
import styles from './ContactFloat.module.css';

export interface FloatLink {
  channel: 'zalo' | 'email' | 'linkedin' | 'facebook';
  label: string;
  href: string;
}

// Popup đang mở (popup báo giá đặt data-modal-open trên <html>; <dialog> mở bằng showModal).
const MODAL = 'dialog[open], [aria-modal="true"]';
const isModalOpen = () =>
  document.documentElement.hasAttribute('data-modal-open') || !!document.querySelector(MODAL);

/** Nút gửi form nào đang nằm dưới nút nổi thì ẩn nút nổi, để không che (SPEC R18 mục 4). */
function coversSubmit(box: DOMRect): boolean {
  const pad = 8;
  return Array.from(document.querySelectorAll('form [type="submit"]')).some((b) => {
    const r = b.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    return (
      r.left < box.right + pad &&
      r.right > box.left - pad &&
      r.top < box.bottom + pad &&
      r.bottom > box.top - pad
    );
  });
}

/**
 * Nút liên hệ nổi ở cạnh phải (SPEC R18 mục 4): bấm thì xổ dọc Zalo, Email, LinkedIn, Facebook;
 * Esc, bấm ra ngoài hoặc Tab ra ngoài thì đóng. Ẩn khi có popup hoặc khi đè lên nút gửi form.
 * Chỉ hiện khi có JavaScript (không có thì chân trang vẫn đủ kênh liên hệ).
 * Lượt bấm được ContactClicks đếm thành contact_click với place=float.
 */
export function ContactFloat({ links, label }: { links: FloatLink[]; label: string }) {
  const ready = useHydrated();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const check = useCallback(() => {
    const box = toggle.current?.getBoundingClientRect();
    const hide = isModalOpen() || (!!box && coversSubmit(box));
    setHidden(hide);
    if (hide) setOpen(false);
  }, []);

  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(check);
    };
    check();
    const mo = new MutationObserver(later);
    mo.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['open', 'aria-modal', 'data-modal-open'],
    });
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      window.removeEventListener('scroll', later);
      window.removeEventListener('resize', later);
    };
  }, [ready, check]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  if (!ready || links.length === 0) return null;

  return (
    <div
      ref={root}
      className={styles.float}
      data-contact-place="float"
      data-open={open || undefined}
      data-hidden={hidden || undefined}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={toggle}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
      >
        <span
          className={styles.mask}
          aria-hidden="true"
          style={{ '--icon': 'url(/icons/wingx-hotline-white.svg)' } as CSSProperties}
        />
      </button>
      <ul id={listId} className={styles.list} aria-label={label}>
        {links.map((l) => (
          <li key={l.channel}>
            <a className={styles.item} href={l.href} rel="noopener" tabIndex={open ? 0 : -1}>
              <span className={styles.text}>{l.label}</span>
              <span className={styles.bubble} aria-hidden="true">
                {l.channel === 'email' ? (
                  <span
                    className={styles.mask}
                    style={{ '--icon': 'url(/icons/wingx-email-white.svg)' } as CSSProperties}
                  />
                ) : (
                  <ShareIcon network={l.channel} />
                )}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
