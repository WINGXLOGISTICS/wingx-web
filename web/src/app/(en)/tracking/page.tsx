import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { TrackingForm } from '@/components/tracking/TrackingForm';
import styles from '@/components/tracking/tracking.module.css';
import { tracking } from '@/content/tracking';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import { pageNames, routes } from '@/content/home';

export const metadata: Metadata = pageMeta({
  title: 'Tracking',
  description: 'Ask your WingX contact where your shipment or warehouse order is.',
  path: '/tracking/',
});

export default async function TrackingPage() {
  const { settings, priceTable } = await getSiteData();
  // Email, hotline lấy từ Sanity "Thông tin chung" như chân trang; thiếu thì email mặc định.
  const email = settings?.email ?? site.email;
  const hotline = settings?.hotline ?? null;
  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.tracking, path: routes.tracking }]} />
      <div className={`wrap ${styles.page}`}>
        <h1 className={styles.h1}>{tracking.title}</h1>
        <p className={styles.lead}>{tracking.lead}</p>
        <TrackingForm email={email} hotline={hotline} />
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
          {tracking.cards(priceTable !== null).map((c) => (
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
