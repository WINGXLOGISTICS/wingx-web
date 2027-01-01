import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { homeText } from '@/content/home';
import { contactText } from '@/content/contact';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactMap } from '@/components/contact/ContactMap';
import { ShareIcon } from '@/components/blog/ShareIcons';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import styles from '@/components/contact/contact.module.css';
import { mapsProfile } from '@/lib/company-links';
import { contactInfo, mapLinks } from '@/lib/contact-page';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath, pagePath } from '@/lib/i18n/routes';
import { privacyState } from '@/lib/privacy';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';

// Trang Liên hệ, đã gửi, lỗi: dùng chung cho /lien-he/… và /en/contact/… (SPEC R18 mục 3, mẫu A).

export const contactMeta = (locale: Locale): Metadata =>
  pageMeta({
    title: contactText[locale].meta.title,
    description: contactText[locale].meta.description,
    path: pagePath('contact', locale),
  });

/** Icon utility một màu (mặt nạ CSS, theo màu chữ): file trong public/icons, chép từ gói hand-off. */
const Icon = ({ file }: { file: string }) => (
  <span
    className={styles.mask}
    aria-hidden="true"
    style={{ '--icon': `url(/icons/${file})` } as CSSProperties}
  />
);

export async function ContactPage({ locale }: { locale: Locale }) {
  const t = contactText[locale];
  const { settings, privacy } = await getSiteData(locale);
  const info = contactInfo(settings);
  const map = mapLinks(info.office, mapsProfile(settings));
  const home = homeText[locale];
  return (
    <>
      <BreadcrumbLd
        trail={[{ name: home.pageNames.contact, path: pagePath('contact', locale) }]}
        locale={locale}
      />
      {/* data-contact-place: lượt bấm email, hotline, Zalo, LinkedIn, Facebook ghi place=contact. */}
      <div className={`wrap ${styles.page}`} data-contact-place="contact">
        <div className={styles.head}>
          <nav aria-label="Breadcrumb" className={styles.crumb}>
            <a href={localizedPath('home', locale)}>{home.nav.home}</a> / {home.pageNames.contact}
          </nav>
          <h1 className={styles.h1}>{t.title}</h1>
          <p className={styles.lead}>{t.lead}</p>
        </div>
        <div className={styles.grid}>
          <div className={styles.left}>
            <ul className={styles.card} aria-label={t.info.label}>
              <li className={styles.row}>
                <span className={styles.ic}>
                  <Icon file="wingx-email-white.svg" />
                </span>
                <div>
                  <p className={styles.lbl}>{t.info.email}</p>
                  <a className={styles.val} href={`mailto:${info.email}`}>
                    {info.email}
                  </a>
                </div>
              </li>
              {info.hotline && (
                <li className={styles.row}>
                  <span className={styles.ic}>
                    <Icon file="wingx-hotline-white.svg" />
                  </span>
                  <div>
                    <p className={styles.lbl}>{t.info.hotline}</p>
                    <p className={styles.val}>{info.hotline.text}</p>
                    <div className={styles.acts}>
                      <a className={styles.mini} href={info.hotline.tel}>
                        {t.info.call}
                      </a>
                      <a className={styles.mini} href={info.hotline.zalo} rel="noopener">
                        <ShareIcon network="zalo" />
                        {t.info.zalo}
                      </a>
                    </div>
                  </div>
                </li>
              )}
              {info.office && (
                <li className={styles.row}>
                  <span className={styles.ic}>
                    <Icon file="wingx-location-white.svg" />
                  </span>
                  <div>
                    <p className={styles.lbl}>{t.info.office}</p>
                    <address className={styles.val}>{info.office}</address>
                  </div>
                </li>
              )}
              {info.social.length > 0 && (
                <li className={styles.row}>
                  <div>
                    <p className={styles.lbl}>{t.info.follow}</p>
                    <div className={styles.soc}>
                      {info.social.map((l) => (
                        <a key={l.href} href={l.href} rel="me noopener" aria-label={l.label}>
                          <ShareIcon network={l.label === 'LinkedIn' ? 'linkedin' : 'facebook'} />
                        </a>
                      ))}
                    </div>
                  </div>
                </li>
              )}
            </ul>
            {map && info.office && <ContactMap address={info.office} links={map} text={t.map} />}
          </div>
          <div className={styles.formCard}>
            <ContactForm
              locale={locale}
              privacyHref={
                privacyState(privacy, site.env) === 'hidden'
                  ? null
                  : localizedPath('privacy', locale)
              }
            />
          </div>
        </div>
      </div>
    </>
  );
}

// Trang sau khi gửi form khi tắt JavaScript, và trang lỗi (api/contact.php chuyển về đây).
export const contactSentMeta = (locale: Locale): Metadata => ({
  title: contactText[locale].meta.sentTitle,
  robots: { index: false },
});

export const contactErrorMeta = (locale: Locale): Metadata => ({
  title: contactText[locale].meta.errorTitle,
  robots: { index: false },
});

export function ContactResultPage({ locale, ok }: { locale: Locale; ok: boolean }) {
  const t = contactText[locale];
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <h1 className={styles.h1}>{ok ? t.sent.title('') : t.errorPage.title}</h1>
        <p className={styles.lead}>{ok ? t.sent.lead : t.errorPage.lead}</p>
        <div>
          <a className="btn" href={localizedPath('contact', locale)}>
            {ok ? t.sent.again : t.errorPage.back}
          </a>
        </div>
      </div>
    </div>
  );
}
