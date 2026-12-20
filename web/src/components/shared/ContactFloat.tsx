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

// Thứ không được che (SPEC R18 mục 4): bảng, ô form, nút, nút chính; trang tự đánh dấu thêm
// bằng data-float-avoid.
const AVOID =
  'table, input, select, textarea, button, a.btn, [role="radio"], label, iframe, [data-float-avoid]';

/** Có phần tử cần tránh (đang hiện, ngoài chính nút nổi) nằm dưới hộp của nút nổi không. */
function coversContent(box: DOMRect, self: HTMLElement): boolean {
  return Array.from(document.querySelectorAll<HTMLElement>(AVOID)).some((el) => {
    if (self.contains(el)) return false;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    if (r.left >= box.right || r.right <= box.left || r.top >= box.bottom || r.bottom <= box.top)
      return false;
    return getComputedStyle(el).visibility !== 'hidden';
  });
}

/**
 * Nút liên hệ nổi ở cạnh phải (SPEC R18 mục 4): bấm thì xổ dọc Zalo, Email, LinkedIn, Facebook;
 * Esc, bấm ra ngoài hoặc Tab ra ngoài thì đóng. Ẩn khi có popup; mờ đi khi đè lên bảng, form, nút
 * (trừ lúc menu đang mở hoặc nút đang có focus).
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
  const openRef = useRef(open);

  const check = useCallback(() => {
    if (isModalOpen()) {
      setHidden(true);
      setOpen(false);
      return;
    }
    const el = root.current;
    const box = toggle.current?.getBoundingClientRect();
    const keep = openRef.current || !el || el.contains(document.activeElement);
    setHidden(!keep && !!box && coversContent(box, el));
  }, []);

  useEffect(() => {
    openRef.current = open;
    check();
  }, [open, check]);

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
      attributeFilter: ['open', 'aria-modal', 'data-modal-open', 'hidden'],
    });
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later, { passive: true });
    document.addEventListener('focusin', later);
    document.addEventListener('focusout', later);
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      window.removeEventListener('scroll', later);
      window.removeEventListener('resize', later);
      document.removeEventListener('focusin', later);
      document.removeEventListener('focusout', later);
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
