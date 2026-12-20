'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath } from '@/lib/i18n/routes';
import { withBlogLink } from '@/lib/blog';
import { LanguageSwitch } from '@/components/i18n/LanguageSwitch';
import styles from './SiteHeader.module.css';

export function SiteHeader({
  showBlog = false,
  posts = {},
  locale = 'en',
}: {
  showBlog?: boolean;
  locale?: Locale;
  /** Slug bài → slug bản dịch, cho nút EN | VI (SPEC R14). */
  posts?: Readonly<Record<string, string>>;
}) {
  const { nav, chrome } = homeText[locale];
  const home = localizedPath('home', locale);
  const links = withBlogLink(nav.links, showBlog, locale);
  // Menu "Our services" (desktop): mở bằng nút, Esc đóng và trả focus. SPEC R8 Đợt 4, mục 4.
  const [servicesOpen, setServicesOpen] = useState(false);
  const ddRef = useRef<HTMLDivElement>(null);
  const ddBtnRef = useRef<HTMLButtonElement>(null);
  // Menu mobile: chạm ra ngoài hoặc Esc thì đóng.
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!servicesOpen && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (servicesOpen) {
        setServicesOpen(false);
        ddBtnRef.current?.focus();
      }
      if (mobileOpen) {
        setMobileOpen(false);
        mobileRef.current?.querySelector('summary')?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (servicesOpen && !ddRef.current?.contains(t)) setServicesOpen(false);
      if (mobileOpen && !mobileRef.current?.contains(t)) setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [servicesOpen, mobileOpen]);

  return (
    <header className={styles.header}>
      <div className="wrap">
        <nav className={styles.bar} aria-label={chrome.mainNav}>
          <Link href={home} aria-label={chrome.homeLink}>
            <img src="/logo.svg" alt="WingX Logistics" className={styles.logo} />
          </Link>
          <div className={styles.links}>
            <div
              ref={ddRef}
              className={styles.dd}
              data-open={servicesOpen || undefined}
              onBlur={(e) => {
                if (!ddRef.current?.contains(e.relatedTarget as Node | null)) {
                  setServicesOpen(false);
                }
              }}
            >
              <button
                ref={ddBtnRef}
                type="button"
                className={styles.ddBtn}
                aria-expanded={servicesOpen}
                aria-controls="services-menu"
                onClick={() => setServicesOpen((o) => !o)}
              >
                {nav.services}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <div className={styles.menu} id="services-menu">
                <div>
                  {nav.serviceLinks.map((l) => (
                    <a key={l.href} href={l.href}>
                      {l.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
            {links.map((l) => (
              <a key={l.href} href={l.href} className={styles.link}>
                {l.label}
              </a>
            ))}
          </div>
          <div className={styles.right}>
            <LanguageSwitch posts={posts} className={styles.lang} />
            <a className={`btn ${styles.cta}`} href={localizedPath('quote', locale)}>
              {nav.cta}
            </a>
            {/* Màn hình nhỏ: menu thu gọn (Website-guidelines, 768–1023 và dưới 768) */}
            <details
              ref={mobileRef}
              className={styles.mobile}
              open={mobileOpen}
              onToggle={(e) => setMobileOpen(e.currentTarget.open)}
            >
              <summary>{mobileOpen ? nav.close : nav.menu}</summary>
              <div className={styles.mobilePanel}>
                {[{ label: nav.home, href: home }, ...nav.serviceLinks, ...links].map((l) => (
                  <a key={l.href} href={l.href}>
                    {l.label}
                  </a>
                ))}
                <LanguageSwitch posts={posts} />
              </div>
            </details>
          </div>
        </nav>
      </div>
    </header>
  );
}
