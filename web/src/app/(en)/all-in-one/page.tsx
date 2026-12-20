import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { pageNames, routes } from '@/content/home';
import { allInOne } from '@/content/all-in-one';
import { WarehouseCards } from '@/components/aio/WarehouseCards';
import styles from '@/components/aio/aio.module.css';
import { InvoiceStage } from '@/components/shared/InvoiceStage';
import { Plans } from '@/components/shared/Plans';
import { planItems } from '@/content/plans';
import { ServicePicker } from '@/components/shared/ServicePicker';
import { getSiteData } from '@/lib/sanity';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import { serviceJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'All in one',
  description: allInOne.meta.description,
  path: routes.allInOne,
});

export default async function AllInOnePage() {
  const { warehouses, transportServices } = await getSiteData();
  const { hero, invoice, warehouse, transport, plans } = allInOne;

  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.allInOne, path: routes.allInOne }]} />
      <JsonLd
        data={serviceJsonLd(
          {
            name: 'All in one logistics',
            serviceType: 'Warehousing, transport and customs clearance',
            path: routes.allInOne,
            description: allInOne.meta.description,
          },
          site.url,
        )}
      />
      <>
        <section className={`wrap g2 ${styles.hero}`}>
          <div className={styles.heroText}>
            <p className="eb eb-live">{hero.eyebrow}</p>
            <h1 className={styles.h1}>{hero.title}</h1>
            <p className={`lead ${styles.dark}`}>{hero.lead}</p>
            <div>
              <a className="btn" href={routes.quote}>
                {hero.cta}
              </a>
            </div>
          </div>
          <InvoiceStage papers={invoice.papers} lines={invoice.lines} reply={invoice.reply} />
        </section>

        <section className="section">
          <div className={`wrap ${styles.stack64}`}>
            {warehouses.length > 0 && (
              <div className={styles.stack24}>
                <div className={styles.head}>
                  <div className={styles.stack12}>
                    <p className="eb">{warehouse.eyebrow}</p>
                    <h2 className="h2">{warehouse.title}</h2>
                  </div>
                  <a className="lk" href={routes.warehouse}>
                    {warehouse.more}
                  </a>
                </div>
                <WarehouseCards warehouses={warehouses} />
              </div>
            )}
            {transportServices.length > 0 && (
              <div className={styles.stack24}>
                <div className={styles.head}>
                  <div className={styles.stack12}>
                    <p className="eb">{transport.eyebrow}</p>
                    <h2 className="h2">{transport.title}</h2>
                  </div>
                  <a className="lk" href={routes.transport}>
                    {transport.more}
                  </a>
                </div>
                <ServicePicker
                  services={transportServices}
                  page="all-in-one"
                  label={transport.label}
                />
              </div>
            )}
          </div>
        </section>

        <Plans
          eyebrow={plans.eyebrow}
          title={plans.title}
          lead={plans.lead}
          cta={plans.cta}
          items={planItems(warehouses.length)}
        />
      </>
    </>
  );
}
