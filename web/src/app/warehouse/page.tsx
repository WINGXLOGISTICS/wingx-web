import type { Metadata } from 'next';
import { routes } from '@/content/home';
import { detail, landing } from '@/content/warehouse';
import { Finder } from '@/components/warehouse/Finder';
import styles from '@/components/warehouse/landing.module.css';
import { getSiteData, type Warehouse } from '@/lib/sanity';
import { photoSrc, photoSrcSet } from '@/lib/warehouse-view';

export const metadata: Metadata = {
  title: 'Warehouses',
  description: landing.hero.title,
  alternates: { canonical: routes.warehouse },
};

/** Diện tích trống chung của mọi kho, nếu kho nào cũng có và bằng nhau. */
function sharedArea(list: Warehouse[]) {
  const areas = new Set(list.map((w) => w.availableArea));
  const [only] = areas;
  return areas.size === 1 && only != null ? only : undefined;
}

export default async function WarehouseLanding() {
  const { warehouses } = await getSiteData();
  const count = warehouses.length;

  return (
    <>
      <section className={`wrap ${styles.hero}`}>
        <div className={styles.heroText}>
          <p className="eb eb-live">{landing.hero.eyebrow}</p>
          <h1 className={styles.h1}>{landing.hero.title}</h1>
          <p className="lead">{landing.hero.lead(count, sharedArea(warehouses))}</p>
        </div>
        {count > 0 && <Finder warehouses={warehouses} />}
      </section>

      {count > 0 && (
        <section className="section">
          <div className={`wrap ${styles.stack}`}>
            <div className={styles.walkHead}>
              <h2 className="h2">{landing.walk.title}</h2>
              <span className="tag muted">{landing.walk.hint(count)}</span>
            </div>
            <div className={styles.car} role="region" aria-label={landing.walk.label} tabIndex={0}>
              {warehouses.map((w) => (
                <Card key={w.slug} w={w} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`section ${styles.plans}`}>
        <div className={`wrap ${styles.stack48}`}>
          <div className={`g2 ${styles.plansHead}`}>
            <div className={styles.stack12}>
              <p className="eb">{landing.plans.eyebrow}</p>
              <h2 className="h2">{landing.plans.title}</h2>
            </div>
            <p className="lead">{landing.plans.lead}</p>
          </div>
          <div className="g3">
            {landing.plans.items.map((p) => (
              <article key={p.name} className={`${styles.plan} ${'best' in p ? styles.best : ''}`}>
                <span className={`tag ${'best' in p ? styles.code : 'muted'}`}>{p.tag}</span>
                <h3 className={styles.h3}>{p.name}</h3>
                <p className="muted">{p.text}</p>
                <ul className={styles.points}>
                  {p.points(count).map((t) => (
                    <li key={t}>
                      <Check />
                      {t}
                    </li>
                  ))}
                </ul>
                <a className={`btn ${'best' in p ? '' : 'btn-o'}`} href={routes.quote}>
                  {landing.plans.cta}
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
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

function Check() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
