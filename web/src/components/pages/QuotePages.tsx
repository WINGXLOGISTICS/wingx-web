import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { homeText } from '@/content/home';
import { quoteText } from '@/content/quote';
import { QuoteForm, SentPanel } from '@/components/quote/QuoteForm';
import styles from '@/components/quote/page.module.css';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath, pagePath } from '@/lib/i18n/routes';
import { privacyState } from '@/lib/privacy';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import { warehouseLabel } from '@/lib/warehouse-label';
import { BreadcrumbLd } from '@/components/shared/JsonLd';

// Trang báo giá, đã gửi, lỗi: dùng chung cho /quote/… và /vi/bao-gia/… (SPEC R14).

export const quoteMeta = (locale: Locale): Metadata =>
  pageMeta({
    title: quoteText[locale].quote.meta.title,
    description: quoteText[locale].quote.meta.description,
    path: pagePath('quote', locale),
  });

export async function QuotePage({ locale }: { locale: Locale }) {
  const { warehouses, settings, privacy } = await getSiteData(locale);
  const { quote } = quoteText[locale];
  return (
    <>
      <BreadcrumbLd
        trail={[{ name: homeText[locale].pageNames.quote, path: pagePath('quote', locale) }]}
        locale={locale}
      />
      <div className={`wrap ${styles.page}`}>
        <div className={styles.head}>
          <p className="eb eb-live">{quote.eyebrow}</p>
          <h1 className={styles.h1}>{quote.title}</h1>
        </div>
        <QuoteForm
          locale={locale}
          warehouses={warehouses.map((w) => ({
            slug: w.slug,
            label: warehouseLabel(w, locale),
          }))}
          hotline={settings?.hotline ?? null}
          privacyHref={
            privacyState(privacy, site.env) === 'hidden' ? null : localizedPath('privacy', locale)
          }
        />
      </div>
    </>
  );
}

// Trang sau khi gửi form khi tắt JavaScript (api/lead.php chuyển về đây).
export const quoteSentMeta = (locale: Locale): Metadata => ({
  title: quoteText[locale].quote.meta.sentTitle,
  robots: { index: false },
});

export async function QuoteSentPage({ locale }: { locale: Locale }) {
  const { settings } = await getSiteData(locale);
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <p className="eb eb-live">{quoteText[locale].quote.eyebrow}</p>
      </div>
      <SentPanel
        refCode={null}
        name=""
        email=""
        hotline={settings?.hotline ?? null}
        locale={locale}
      />
    </div>
  );
}

// Trang khi form gửi lỗi lúc tắt JavaScript (api/lead.php chuyển về đây).
export const quoteErrorMeta = (locale: Locale): Metadata => ({
  title: quoteText[locale].quote.meta.errorTitle,
  robots: { index: false },
});

export function QuoteErrorPage({ locale }: { locale: Locale }) {
  const { quote } = quoteText[locale];
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <p className="eb eb-live">{quote.eyebrow}</p>
        <h1 className={styles.h1}>{quote.errorPage.title}</h1>
        <p className="lead">{quote.errorPage.lead}</p>
        <div>
          <a className="btn" href={localizedPath('quote', locale)}>
            {quote.errorPage.back}
          </a>
        </div>
      </div>
    </div>
  );
}
