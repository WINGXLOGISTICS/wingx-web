import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { routes } from '@/content/home';
import { quote } from '@/content/quote';
import { QuoteForm } from '@/components/quote/QuoteForm';
import styles from '@/components/quote/page.module.css';
import { getSiteData } from '@/lib/sanity';

export const metadata: Metadata = pageMeta({
  title: 'Get a quote',
  description: quote.title,
  path: routes.quote,
});

export default async function QuotePage() {
  const { warehouses, settings } = await getSiteData();
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <p className="eb eb-live">{quote.eyebrow}</p>
        <h1 className={styles.h1}>{quote.title}</h1>
      </div>
      <QuoteForm
        warehouses={warehouses.map((w) => ({
          slug: w.slug,
          label: `${w.code} ${w.name}, ${w.region}`,
        }))}
        hotline={settings?.hotline ?? null}
      />
    </div>
  );
}
