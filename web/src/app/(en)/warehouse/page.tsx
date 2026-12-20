import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { pageNames, routes } from '@/content/home';
import { detail, landing } from '@/content/warehouse';
import { Plans } from '@/components/shared/Plans';
import { planItems } from '@/content/plans';
import { Finder } from '@/components/warehouse/Finder';
import { FreeSpaceLead } from '@/components/warehouse/FreeSpace';
import styles from '@/components/warehouse/landing.module.css';
import { WalkStrip } from '@/components/warehouse/WalkStrip';
import { getSiteData, type Warehouse } from '@/lib/sanity';
import { photoSrc, photoSrcSet } from '@/lib/warehouse-view';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import { latestCheck, warehousesDescription } from '@/lib/page-lead';
import { lowestRate, serviceJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const { warehouses, priceTable } = await getSiteData();
  return pageMeta({
    title: 'Warehouses',
    description: describe(warehouses, priceTable),
    path: routes.warehouse,
  });
}

/** Mô tả trang có số (SPEC R13 mục 6). */
function describe(list: Warehouse[], table: Parameters<typeof lowestRate>[0]) {
  return warehousesDescription(
    list.length,
    lowestRate(table),
    latestCheck(list.map((w) => w.availableAreaAsOf)),
  );
}

/** Diện tích trống chung của mọi kho, nếu kho nào cũng có cùng số và cùng ngày kiểm tra. */
function sharedArea(list: Warehouse[]) {
  const keys = new Set(list.map((w) => `${w.availableArea}|${w.availableAreaAsOf}`));
  const [w] = list;
  return keys.size === 1 && w?.availableArea != null && w.availableAreaAsOf
    ? { area: w.availableArea, asOf: w.availableAreaAsOf }
    : { area: null, asOf: null };
}

export default async function WarehouseLanding() {
  const { warehouses, priceTable } = await getSiteData();
  const count = warehouses.length;

  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.warehouse, path: routes.warehouse }]} />
      <JsonLd
        data={serviceJsonLd(
          {
            name: 'Warehouse rental',
            serviceType: 'Warehousing',
            path: routes.warehouse,
            description: landing.hero.title,
            priceFrom: lowestRate(priceTable),
          },
          site.url,
        )}
      />
      <>
        <section className={`wrap ${styles.hero}`}>
          <div className={styles.heroText}>
            <p className="eb eb-live">{landing.hero.eyebrow}</p>
            <h1 className={styles.h1}>{landing.hero.title}</h1>
            <FreeSpaceLead
              count={count}
              priceFrom={lowestRate(priceTable)}
              {...sharedArea(warehouses)}
            />
          </div>
          {count > 0 && <Finder warehouses={warehouses} />}
        </section>

        {count > 0 && (
          <section className="section">
            <div className={`wrap ${styles.stack}`}>
              <WalkStrip count={count}>
                {warehouses.map((w) => (
                  <Card key={w.slug} w={w} />
                ))}
              </WalkStrip>
            </div>
          </section>
        )}

        <Plans
          eyebrow={landing.plans.eyebrow}
          title={landing.plans.title}
          lead={landing.plans.lead}
          cta={landing.plans.cta}
          items={planItems(count)}
        />
      </>
    </>
  );
}

function Card({ w }: { w: Warehouse }) {
  const [a, b] = w.photos;
  return (
    <article className={styles.card}>
      <div className={styles.cardPhotos}>
        {[a, b].map(
          (p, i) =>
            p && (
              <img
                key={i}
                src={photoSrc(p.url, i === 0 ? 480 : 240)}
                srcSet={photoSrcSet(p.url, i === 0 ? [320, 480, 720] : [240, 360])}
                sizes={i === 0 ? '260px' : '130px'}
                alt={p.alt}
                loading="lazy"
                width={p.width}
                height={p.height}
              />
            ),
        )}
      </div>
      <div className={styles.cardBody}>
        <p className={`tag ${styles.code}`}>
          {w.code} · {w.region}
        </p>
        <h3 className={styles.h3}>{w.name}</h3>
        <p className="muted">{[w.short, w.fire].filter(Boolean).join('. ')}.</p>
        <a className="lk" href={`${routes.warehouse}${w.slug}/`}>
          {detail.view}
          <span className="visually-hidden"> {w.name}</span>
        </a>
      </div>
    </article>
  );
}
