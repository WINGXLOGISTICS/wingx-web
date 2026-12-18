import type { SiteSettings } from '@/lib/sanity';
import { footerLines, socialLinks } from '@/lib/footer';
import { site } from '@/lib/site';
import styles from './SiteFooter.module.css';

/** Chân trang. Thông tin pháp nhân lấy từ Sanity; mục nào trống thì không hiện. */
export function SiteFooter({ settings }: { settings: SiteSettings | null }) {
  const company = footerLines(settings);
  const email = settings?.email || site.email;

  return (
    <footer className={styles.footer} data-theme="dark">
      <img src="/ghost-x.svg" alt="" aria-hidden="true" className={styles.ghost} />
      <div className={`wrap ${styles.row}`}>
        <img src="/logo-reversed.svg" alt="WingX Logistics" className={styles.logo} />
        {company.length > 0 && (
          <div className={styles.legal}>
            {company.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        )}
        <div className={styles.contact}>
          <a href={`mailto:${email}`}>{email}</a>
          {settings?.hotline && (
            <a href={`tel:${settings.hotline.replace(/\s+/g, '')}`}>{settings.hotline}</a>
          )}
          {socialLinks(settings).map((l) => (
            <a key={l.label} href={l.href} rel="me noopener">
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
