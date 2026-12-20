import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { TrackingForm } from '@/components/tracking/TrackingForm';
import styles from '@/components/tracking/tracking.module.css';
import { trackingText } from '@/content/tracking';
import type { Locale } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/routes';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import { homeText } from '@/content/home';

// Thân trang tra cứu, dùng chung cho /tracking/ và /vi/tra-cuu/ (SPEC R14).
export const trackingMeta = (locale: Locale): Metadata =>
  pageMeta({
    title: trackingText[locale].meta.title,
    description: trackingText[locale].meta.description,
    path: pagePath('tracking', locale),
  });

export async function TrackingPage({ locale }: { locale: Locale }) {
  const tracking = trackingText[locale];
  const { settings } = await getSiteData(locale);
  // Email, hotline lấy từ Sanity "Thông tin chung" như chân trang; thiếu thì email mặc định.
  const email = settings?.email ?? site.email;
  const hotline = settings?.hotline ?? null;
  return (
    <>
      <BreadcrumbLd
        trail={[{ name: homeText[locale].pageNames.tracking, path: pagePath('tracking', locale) }]}
        locale={locale}
      />
      <div className={`wrap ${styles.page}`}>
        <p className={`tag ${styles.soon}`}>{tracking.soon}</p>
        <h1 className={styles.h1}>{tracking.title}</h1>
        <p className={styles.lead}>{tracking.lead}</p>
        <TrackingForm email={email} hotline={hotline} locale={locale} />
        <div className={styles.faqs}>
          {tracking.faqs(email, hotline).map((f) => (
            <details key={f.q} className={styles.faq}>
              <summary>
                {f.q}
                <span aria-hidden="true" className={styles.chev}>
                  ⌄
                </span>
              </summary>
              <p className="muted">{f.a}</p>
            </details>
          ))}
        </div>
        <div className={styles.cards}>
          {tracking.cards.map((c) => (
            <section key={c.title} className={styles.card}>
              <h2 className={styles.cardTitle}>{c.title}</h2>
              <p className="muted">{c.text}</p>
              <a className={`btn btn-o ${styles.cardBtn}`} href={c.href}>
                {c.cta}
              </a>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
