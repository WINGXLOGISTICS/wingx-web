import Link from 'next/link';
import { nav, routes } from '@/content/home';
import styles from './SiteHeader.module.css';

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className="wrap">
        <nav className={styles.bar} aria-label="Main">
          <Link href="/" aria-label="WingX Logistics home">
            <img src="/logo.svg" alt="WingX Logistics" className={styles.logo} />
          </Link>
          <div className={styles.links}>
            <div className={styles.dd}>
              <button type="button" className={styles.ddBtn} aria-haspopup="true">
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
              <div className={styles.menu}>
                <div>
                  {nav.serviceLinks.map((l) => (
                    <a key={l.href} href={l.href}>
                      {l.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
            {nav.links.map((l) => (
              <a key={l.href} href={l.href} className={styles.link}>
                {l.label}
              </a>
            ))}
          </div>
          <div className={styles.right}>
            <a className={`btn ${styles.cta}`} href={routes.quote}>
              {nav.cta}
            </a>
            {/* Màn hình nhỏ: menu thu gọn (Website-guidelines, 768–1023 và dưới 768) */}
            <details className={styles.mobile}>
              <summary>{nav.menu}</summary>
              <div className={styles.mobilePanel}>
                {[...nav.serviceLinks, ...nav.links].map((l) => (
                  <a key={l.href} href={l.href}>
                    {l.label}
                  </a>
                ))}
              </div>
            </details>
          </div>
        </nav>
      </div>
    </header>
  );
}
