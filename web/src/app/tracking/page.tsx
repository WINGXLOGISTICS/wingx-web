import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { TrackingForm } from '@/components/tracking/TrackingForm';
import styles from '@/components/tracking/tracking.module.css';
import { tracking } from '@/content/tracking';
import { getSiteData } from '@/lib/sanity';

export const metadata: Metadata = pageMeta({
  title: 'Tracking',
  description: 'Ask your WingX contact where your shipment or warehouse order is.',
  path: '/tracking/',
});

export default async function TrackingPage() {
  const { warehouses } = await getSiteData();
  return (
    <div className={`wrap ${styles.page}`}>
      <h1 className={styles.h1}>{tracking.title}</h1>
      <p className={styles.lead}>
        Choose <b>Transport</b> or <b>Warehouse</b> and enter your number to see where your goods
        are.
      </p>
      <TrackingForm />
      <div className={styles.faqs}>
        {tracking.faqs.map((f) => (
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
        {tracking.cards(warehouses.length).map((c) => (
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
  );
}
