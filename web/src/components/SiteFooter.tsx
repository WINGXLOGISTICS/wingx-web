import type { SiteSettings } from '@/lib/sanity';
import { footerLines, socialLinks } from '@/lib/footer';
import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath } from '@/lib/i18n/routes';
import { site } from '@/lib/site';
import { withBlogLink } from '@/lib/blog';
import styles from './SiteFooter.module.css';

/** Chân trang. Thông tin pháp nhân lấy từ Sanity; mục nào trống thì không hiện. */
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
  const company = footerLines(settings, locale);
  const email = settings?.email || site.email;
  // Icon: SPEC R8, chân trang. Hotline từ bộ thương hiệu; email vẽ theo kiểu utility; logo hãng.
  const social = { LinkedIn: 'linkedin-white.svg', Facebook: 'facebook-white.svg' } as const;
  const contacts: { href: string; label: string; icon: string; rel?: string }[] = [
    { href: `mailto:${email}`, label: email, icon: 'wingx-email-white.svg' },
    ...(settings?.hotline
      ? [
          {
            href: `tel:${settings.hotline.replace(/\s+/g, '')}`,
            label: settings.hotline,
            icon: 'wingx-hotline-white.svg',
          },
        ]
      : []),
    ...socialLinks(settings).map((l) => ({
      ...l,
      icon: social[l.label as keyof typeof social],
      rel: 'me noopener',
    })),
  ];

  // Link điều hướng lấy từ menu (một nguồn), thêm nút báo giá (SPEC R8 Đợt 3, mục 4).
  const navLinks = [
    ...nav.serviceLinks,
    ...withBlogLink(nav.links, showBlog, locale),
    { label: nav.cta, href: localizedPath('quote', locale) },
    ...(showPrivacy ? [{ label: chrome.privacy, href: localizedPath('privacy', locale) }] : []),
  ];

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
        <ul className={styles.contact} aria-label={chrome.contact}>
          {contacts.map((c) => (
            <li key={c.href}>
              <a className={styles.chip} href={c.href} {...(c.rel ? { rel: c.rel } : {})}>
                <span
                  data-icon
                  aria-hidden="true"
                  className={styles.icon}
                  style={{ ['--icon' as string]: `url(/icons/${c.icon})` }}
                />
                {c.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
