import type { SiteSettings } from '@/lib/sanity';
import { footerDetails, footerParent, socialLinks, type FooterDetail } from '@/lib/footer';
import { homeText } from '@/content/home';
import { COMPANY_ANCHOR } from '@/content/legal';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath, type PageKey } from '@/lib/i18n/routes';
import styles from './SiteFooter.module.css';

/** Thứ tự cột Liên hệ (mẫu 1): hotline, email, văn phòng, mã số thuế. */
const CONTACT_ORDER: FooterDetail['key'][] = ['phone', 'email', 'office', 'tax'];

/**
 * Chân trang mẫu 1, 4 cột (SPEC R18 mục 5, Nhi chọn 20/12/2026): logo, dòng giới thiệu, mạng xã
 * hội; cột Dịch vụ, Công ty, Liên hệ; hàng dưới có dòng thuộc Công ty Cổ phần Đầu tư WingX kèm
 * logo WingX Holdings và các link pháp lý (SPEC R21). Lượt bấm hotline, email, mạng xã hội ghi place=footer.
 */
export function SiteFooter({
  settings,
  showPrivacy = false,
  showLegal = false,
  showBlog = false,
  locale = 'en',
}: {
  locale?: Locale;
  settings: SiteSettings | null;
  /** Trang Privacy có trên bản dựng này (SPEC R8 Đợt 3, mục 3). */
  showPrivacy?: boolean;
  /** Trang Điều khoản và Khiếu nại có trên bản dựng này (SPEC R21). */
  showLegal?: boolean;
  /** Có bài blog ở ngôn ngữ này (SPEC R9). */
  showBlog?: boolean;
}) {
  const { nav, chrome, pageNames } = homeText[locale];
  const details = footerDetails(settings, locale).sort(
    (a, b) => CONTACT_ORDER.indexOf(a.key) - CONTACT_ORDER.indexOf(b.key),
  );
  // Logo hãng ở chân trang (SPEC R8, ngoại lệ icon trong CLAUDE.md).
  const icons = { LinkedIn: 'linkedin-white.svg', Facebook: 'facebook-white.svg' } as const;
  const social = socialLinks(settings);
  const link = (k: keyof typeof pageNames & PageKey, label = pageNames[k]) => ({
    label,
    href: localizedPath(k, locale),
  });

  // Thứ tự theo SPEC R21 mục 3.
  const legal = [
    ...(showLegal
      ? [
          {
            label: chrome.companyDetails,
            href: `${localizedPath('terms', locale)}#${COMPANY_ANCHOR}`,
          },
          link('terms'),
          link('complaints'),
        ]
      : []),
    ...(showPrivacy ? [link('privacy', chrome.privacy)] : []),
  ];

  const columns = [
    {
      id: 'services',
      title: chrome.footerServices,
      links: [
        ...nav.serviceLinks,
        link('tracking'),
        { label: nav.cta, href: localizedPath('quote', locale) },
      ],
    },
    {
      id: 'company',
      title: chrome.footerCompany,
      links: [link('about'), link('careers'), ...(showBlog ? [link('blog')] : []), link('contact')],
    },
  ];

  return (
    <footer className={styles.footer} data-theme="dark" data-contact-place="footer">
      <img src="/ghost-x.svg" alt="" aria-hidden="true" className={styles.ghost} />
      <div className={`wrap ${styles.top}`}>
        <div className={styles.brand} data-footer-brand>
          <img src="/logo-reversed.svg" alt="WingX Logistics" className={styles.logo} />
          {social.length > 0 && (
            <ul className={styles.social} aria-label={chrome.social}>
              {social.map((l) => (
                <li key={l.href}>
                  <a
                    className={styles.iconLink}
                    href={l.href}
                    rel="me noopener"
                    aria-label={l.label}
                  >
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
        {/* Một vùng điều hướng cho 2 cột link; tên cột là tiêu đề, không đặt tên riêng cho từng cột
            để không trùng nhãn ô "Công ty" / "Company" của form báo giá. */}
        <nav className={styles.nav} aria-label={chrome.footer}>
          {columns.map((c) => (
            <div key={c.id} className={styles.col} data-footer-col>
              <h2 className={styles.cap}>{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className={styles.contact} data-footer-contact>
          <h2 id="footer-contact" className={styles.cap}>
            {chrome.contact}
          </h2>
          <address>
            <ul aria-labelledby="footer-contact">
              {details.map((d) => (
                <li key={d.key} className={d.href ? undefined : styles.muted}>
                  {d.href ? (
                    <a href={d.href} rel="noopener">
                      {d.text}
                    </a>
                  ) : (
                    d.text
                  )}
                </li>
              ))}
            </ul>
          </address>
        </div>
      </div>
      <div className="wrap">
        <div className={styles.bottom} data-footer-bottom>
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
          {legal.length > 0 && (
            <ul className={styles.legal} aria-label={chrome.footerLegal}>
              {legal.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
