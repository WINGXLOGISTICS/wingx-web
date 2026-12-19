import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { pageNames, routes } from '@/content/home';
import { transport } from '@/content/transport';
import { CtaBand } from '@/components/shared/CtaBand';
import { ServicePicker } from '@/components/shared/ServicePicker';
import { Stats } from '@/components/shared/Stats';
import styles from '@/components/transport/transport.module.css';
import { getSiteData } from '@/lib/sanity';
import { statsFor } from '@/lib/transport-view';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import { serviceJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'Transport & Express',
  description: transport.meta.description,
  path: routes.transport,
});

export default async function TransportPage() {
  const { transportServices, stats } = await getSiteData();
  const pageStats = statsFor(stats, 'transport');
  // 4 kiểu đang chạy, theo thứ tự cố định; dịch vụ chưa có câu mô tả thì bỏ.
  const glance = transport.hero.glanceCodes.flatMap((code) =>
    transportServices.filter((t) => t.code === code && t.status === 'live' && t.summary),
  );

  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.transport, path: routes.transport }]} />
      <JsonLd
        data={serviceJsonLd(
          {
            name: 'Transport',
            serviceType: 'Freight transport',
            path: routes.transport,
            description: transport.meta.description,
          },
          site.url,
        )}
      />
      <>
        <section
          className={`wrap ${styles.hero} ${pageStats.length || glance.length ? '' : styles.heroSolo}`}
        >
          <div className={styles.heroText}>
            <p className="eb eb-live">{transport.hero.eyebrow}</p>
            <h1 className={styles.h1}>{transport.hero.title}</h1>
            <p className={`lead ${styles.dark}`}>{transport.hero.lead}</p>
            <div className={styles.actions}>
              <a className="btn" href={routes.quote}>
                {transport.hero.cta}
              </a>
              {transportServices.length > 0 && (
                <a className="lk" href="#services">
                  {transport.hero.more}
                </a>
              )}
            </div>
          </div>
          {(glance.length > 0 || pageStats.length > 0) && (
            <div className={styles.heroSide}>
              {glance.length > 0 && (
                <aside className={styles.glance} aria-label={transport.hero.glance}>
                  <ul>
                    {glance.map((s) => (
                      <li key={s.code}>
                        <img
                          src={`/icons/wingx-${s.icon}-light.svg`}
                          alt=""
                          width={40}
                          height={40}
                        />
                        <div>
                          <span className="tag">{s.code}</span>
                          <p className="muted">{s.summary}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
              <Stats stats={pageStats} className={`glass ${styles.stats}`} />
            </div>
          )}
        </section>

        {transportServices.length > 0 && (
          <section id="services" className="section">
            <div className={`wrap ${styles.stack32}`}>
              <h2 className="h2">{transport.services.title}</h2>
              <ServicePicker
                services={transportServices}
                page="transport"
                label={transport.services.label}
                reply={transport.services.reply}
              />
            </div>
          </section>
        )}

        <section className={`section ${styles.tint}`}>
          <div className={`wrap ${styles.stack48}`}>
            <div className={styles.head}>
              <p className="eb">{transport.steps.eyebrow}</p>
              <h2 className="h2">{transport.steps.title}</h2>
            </div>
            <ol className={`g4 ${styles.steps}`}>
              {transport.steps.items.map((s, i) => (
                <li key={s.title}>
                  <img src={`/icons/wingx-${s.icon}-light.svg`} alt="" width={48} height={48} />
                  <span className={`tag ${styles.accent}`}>
                    STEP {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className={styles.stepTitle}>{s.title}</h3>
                  <p className="muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section">
          <div className={`wrap g2 ${styles.cargo}`}>
            <div className={styles.head}>
              <p className="eb">{transport.cargo.eyebrow}</p>
              <h2 className="h2">{transport.cargo.title}</h2>
            </div>
            <ul className={styles.cargoList}>
              {transport.cargo.items.map((c) => (
                <li key={c.title}>
                  <Mark yes={c.yes} />
                  <div>
                    <p className={styles.cargoTitle}>
                      {c.title}{' '}
                      <span className={`tag ${c.yes ? styles.yes : styles.no}`}>
                        {c.yes ? 'YES' : 'NO'}
                      </span>
                    </p>
                    <p className="muted">{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <CtaBand {...transport.band} />
      </>
    </>
  );
}

function Mark({ yes }: { yes: boolean }) {
  return (
    <svg
      className={yes ? styles.yes : styles.no}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={yes ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 6l12 12M18 6L6 18'} />
    </svg>
  );
}
