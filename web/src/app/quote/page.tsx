import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { pageNames, routes } from '@/content/home';
import { quote } from '@/content/quote';
import { QuoteForm } from '@/components/quote/QuoteForm';
import styles from '@/components/quote/page.module.css';
import { privacyState } from '@/lib/privacy';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import { warehouseLabel } from '@/lib/warehouse-label';
import { BreadcrumbLd } from '@/components/shared/JsonLd';

export const metadata: Metadata = pageMeta({
  title: 'Get a quote',
  description: quote.title,
  path: routes.quote,
});

export default async function QuotePage() {
  const { warehouses, settings, privacy } = await getSiteData();
  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.quote, path: routes.quote }]} />
      <div className={`wrap ${styles.page}`}>
        <div className={styles.head}>
          <p className="eb eb-live">{quote.eyebrow}</p>
          <h1 className={styles.h1}>{quote.title}</h1>
        </div>
        <QuoteForm
          warehouses={warehouses.map((w) => ({
            slug: w.slug,
            label: warehouseLabel(w),
          }))}
          hotline={settings?.hotline ?? null}
          privacyHref={privacyState(privacy, site.env) === 'hidden' ? null : routes.privacy}
        />
      </div>
    </>
  );
}
