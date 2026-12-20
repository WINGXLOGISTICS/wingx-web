import type { SiteSettings } from '@/lib/sanity';
import { footerDetails, footerParent, socialLinks } from '@/lib/footer';
import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath } from '@/lib/i18n/routes';
import { withBlogLink } from '@/lib/blog';
import styles from './SiteFooter.module.css';

/**
 * Chân trang gọn (SPEC R18 mục 5): logo, link, mạng xã hội; một cụm chữ nhỏ (văn phòng, mã số
 * thuế, điện thoại, email) và dòng thuộc Công ty Cổ phần Đầu tư WingX kèm logo WingX Holdings.
 */
export function SiteFooter({
  settings,
  showPrivacy = false,
  showBlog = false,
  locale = 'en',
}: {
  locale?: Locale;
  settings: SiteSettings | null;
  /** Trang Privacy có trên bản dựng này (SPEC R8 Đợt 3, mục 3). */
  showPrivacy?: boolean;
  /** Có bài blog tiếng Anh (SPEC R9). */
  showBlog?: boolean;
}) {
  const { nav, chrome } = homeText[locale];
  const details = footerDetails(settings, locale);
  // Logo hãng ở chân trang (SPEC R8, ngoại lệ icon trong CLAUDE.md).
  const icons = { LinkedIn: 'linkedin-white.svg', Facebook: 'facebook-white.svg' } as const;
  const social = socialLinks(settings);

  // Link điều hướng lấy từ menu (một nguồn), thêm nút báo giá (SPEC R8 Đợt 3, mục 4).
  const navLinks = [
    ...nav.serviceLinks,
    ...withBlogLink(nav.links, showBlog, locale),
    { label: nav.cta, href: localizedPath('quote', locale) },
    ...(showPrivacy ? [{ label: chrome.privacy, href: localizedPath('privacy', locale) }] : []),
  ];

  return (
    <footer className={styles.footer} data-theme="dark" data-contact-place="footer">
      <img src="/ghost-x.svg" alt="" aria-hidden="true" className={styles.ghost} />
      <div className={`wrap ${styles.top}`}>
        <img src="/logo-reversed.svg" alt="WingX Logistics" className={styles.logo} />
        <nav className={styles.nav} aria-label={chrome.footer}>
          <ul>
            {navLinks.map((l) => (
              <li key={l.href}>
                <a className="inline-link" href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {social.length > 0 && (
          <ul className={styles.social} aria-label={chrome.social}>
            {social.map((l) => (
              <li key={l.href}>
                <a className={styles.iconLink} href={l.href} rel="me noopener" aria-label={l.label}>
                  <span
                    data-icon
                    aria-hidden="true"
                    className={styles.icon}
                    style={{
                      ['--icon' as string]: `url(/icons/${icons[l.label as keyof typeof icons]})`,
                    }}
                  />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="wrap">
        <div className={styles.bottom}>
          <address className={styles.details}>
            <ul aria-label={chrome.contact}>
              {details.map((d) => (
                <li key={d.key}>{d.href ? <a href={d.href}>{d.text}</a> : d.text}</li>
              ))}
            </ul>
          </address>
          <p className={styles.parent}>
            <picture>
              <source srcSet="/brand/wingx-holdings.webp" type="image/webp" />
              <img
                src="/brand/wingx-holdings.png"
                alt="WingX Holdings"
                width={159}
                height={64}
                className={styles.holdings}
              />
            </picture>
            <span>{footerParent(settings, locale)}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
