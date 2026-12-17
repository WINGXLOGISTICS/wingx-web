import type { SiteSettings } from '@/lib/sanity';
import { site } from '@/lib/site';
import styles from './SiteFooter.module.css';

/** Chân trang. Thông tin pháp nhân lấy từ Sanity; mục nào trống thì không hiện. */
export function SiteFooter({ settings }: { settings: SiteSettings | null }) {
  const company = [
    settings?.legalName,
    settings?.taxCode ? `tax code ${settings.taxCode}` : null,
    settings?.address,
  ].filter(Boolean);
  const email = settings?.email || site.email;

  return (
    <footer className={styles.footer} data-theme="dark">
      <img src="/ghost-x.svg" alt="" aria-hidden="true" className={styles.ghost} />
      <div className={`wrap ${styles.row}`}>
        <img src="/logo-reversed.svg" alt="WingX Logistics" className={styles.logo} />
        {company.length > 0 && <div>{company.join(', ')}</div>}
        <div className={styles.contact}>
          <a href={`mailto:${email}`}>{email}</a>
          {settings?.hotline && (
            <a href={`tel:${settings.hotline.replace(/\s+/g, '')}`}>{settings.hotline}</a>
          )}
        </div>
      </div>
    </footer>
  );
}
