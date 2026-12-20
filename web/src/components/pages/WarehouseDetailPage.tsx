import type { Metadata } from 'next';
import { quoteHref } from '@/lib/quote-link';
import type { WarehousePriceTable } from '@wingx/pricing';
import { warehouseLead, type LeadInput } from '@/lib/page-lead';
import { lowestRate, pageMeta, warehouseOgImage } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { homeText } from '@/content/home';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import { pagePath, warehousePath } from '@/lib/i18n/routes';
import { FreeSpaceFact, WarehouseLeadLine } from '@/components/warehouse/FreeSpace';
import { Gallery } from '@/components/warehouse/Gallery';
import { PickScroll, QuoteBar } from '@/components/warehouse/QuoteBar';
import { WarehouseEstimate } from '@/components/warehouse/WarehouseEstimate';
import styles from '@/components/warehouse/warehouse.module.css';
import { getSiteData, type Warehouse } from '@/lib/sanity';
import { eyebrow, otherWarehouses, photoSrc, photoSrcSet } from '@/lib/warehouse-view';
import { BreadcrumbLd } from '@/components/shared/JsonLd';

// Thân trang một kho, dùng chung cho /warehouse/<slug>/ và /vi/kho-bai/<slug>/ (SPEC R14).
type Props = { params: Promise<{ slug: string }> };

export async function warehouseParams() {
  const { warehouses } = await getSiteData();
  return warehouses.map((w) => ({ slug: w.slug }));
}

async function find(params: Props['params'], locale: Locale) {
  const { slug } = await params;
  const data = await getSiteData(locale);
  const warehouse = data.warehouses.find((w) => w.slug === slug);
  if (!warehouse) notFound();
  return { ...data, warehouse };
}

const leadInput = (w: Warehouse, table: WarehousePriceTable | null): LeadInput => ({
  area: w.availableArea,
  asOf: w.availableAreaAsOf,
  priceFrom: lowestRate(table),
  place: w.area,
  distances: w.distances,
});

export async function warehouseMeta({ params }: Props, locale: Locale): Promise<Metadata> {
  const { warehouse: w, priceTable } = await find(params, locale);
  const { detail } = warehouseText[locale];
  // SPEC R13 mục 6: câu có số; chưa có số nào thì giữ mô tả cũ.
  const lead = warehouseLead(leadInput(w, priceTable), new Date(), locale);
  return pageMeta({
    title: detail.title(w.name),
    description: lead || [w.short, w.area].filter(Boolean).join('. ') + '.',
    path: warehousePath(w.slug, locale),
    image: warehouseOgImage(w.photos, w.name),
  });
}

export async function WarehouseDetailPage({ params, locale }: Props & { locale: Locale }) {
  const { warehouse: w, warehouses, priceTable } = await find(params, locale);
  const { detail, month } = warehouseText[locale];
  const home = pagePath('warehouse', locale);
  const here = (slug: string) => warehousePath(slug, locale);
  const rentFrom = priceTable?.durationBands[0];

  return (
    <>
      <BreadcrumbLd
        trail={[
          { name: homeText[locale].pageNames.warehouse, path: home },
          { name: w.name, path: here(w.slug) },
        ]}
        locale={locale}
      />
      <>
        <div className={`wrap ${styles.head}`}>
          <nav aria-label="Breadcrumb" className={styles.crumb}>
            <a href={home}>{detail.crumb}</a> / {w.region} / {w.name}
          </nav>
          <nav id="warehouse-pick" aria-label={detail.pickLabel} className={styles.pick}>
            {warehouses.map((o) => (
              <a
                key={o.slug}
                href={here(o.slug)}
                aria-current={o.slug === w.slug ? 'page' : undefined}
              >
                {o.code} {o.name}
              </a>
            ))}
          </nav>
          <p className={`tag ${styles.accent}`}>{eyebrow(w)}</p>
          <h1 className={styles.h1}>{detail.title(w.name)}</h1>
          <WarehouseLeadLine className="muted" input={leadInput(w, priceTable)} locale={locale} />
        </div>

        <div className={`wrap ${styles.top}`}>
          <Gallery name={w.name} photos={w.photos} mapUrl={w.mapUrl} locale={locale} />
          <WarehouseEstimate table={priceTable} warehouse={w} locale={locale} />
        </div>
        <PickScroll navId="warehouse-pick" />
        <QuoteBar
          name={w.name}
          href={quoteHref({ service: 'warehouse', warehouse: w.slug }, locale)}
          locale={locale}
        />

        <div className={`wrap ${styles.below}`}>
          <section aria-labelledby="facts">
            <h2 id="facts" className={styles.h3}>
              {detail.facts.title}
            </h2>
            <dl className={styles.facts}>
              <FreeSpaceFact
                area={w.availableArea}
                asOf={w.availableAreaAsOf}
                label={detail.facts.space}
                note={detail.facts.spaceNote}
                locale={locale}
                classes={{
                  fact: styles.fact ?? '',
                  big: styles.big ?? '',
                  small: styles.small ?? '',
                }}
              />
              <Fact label={detail.facts.fire}>{w.fire}</Fact>
              <Fact label={detail.facts.security}>{w.security}</Fact>
              <Fact label={detail.facts.loading}>{w.loading}</Fact>
              <Fact label={detail.facts.cargo}>{w.cargo}</Fact>
              {rentFrom != null && (
                <Fact label={detail.facts.rentFrom} mono>
                  {month(rentFrom)}
                </Fact>
              )}
              <Fact label={detail.facts.systems} wide>
                {w.systems}
              </Fact>
            </dl>
          </section>
          {(w.services.length > 0 || w.note) && (
            <section aria-labelledby="services">
              <h2 id="services" className={styles.h3}>
                {detail.services}
              </h2>
              {w.services.length > 0 && (
                <ul className={styles.services}>
                  {w.services.map((s) => (
                    <li key={s.name}>
                      <span>{s.name}</span>
                      {s.code && <span className="tag muted">{s.code}</span>}
                    </li>
                  ))}
                </ul>
              )}
              {w.note && <p className={styles.note}>{w.note}</p>}
            </section>
          )}
        </div>

        <Others
          list={otherWarehouses(warehouses, w.slug)}
          href={here}
          title={detail.others}
          view={detail.view}
        />
      </>
    </>
  );
}

function Fact({
  label,
  children,
  mono,
  note,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
  note?: string;
  wide?: boolean;
}) {
  // Ô trống trong Sanity thì không hiện (SPEC R3, khối 4).
  if (children == null || children === '') return null;
  return (
    <div className={`${styles.fact} ${wide ? styles.wide : ''}`}>
      <dt className="muted">{label}</dt>
      <dd className={mono ? `mono ${styles.big}` : styles.value}>{children}</dd>
      {note && <dd className={`muted ${styles.small}`}>{note}</dd>}
    </div>
  );
}

function Others({
  list,
  href,
  title,
  view,
}: {
  list: Warehouse[];
  href: (slug: string) => string;
  title: string;
  view: string;
}) {
  if (list.length === 0) return null;
  return (
    <section className={`wrap ${styles.others}`} aria-labelledby="others">
      <h2 id="others" className={styles.othersTitle}>
        {title}
      </h2>
      <div className={styles.otherGrid}>
        {list.map((o) => {
          const cover = o.photos[0];
          return (
            <a key={o.slug} className={styles.other} href={href(o.slug)}>
              {cover && (
                <img
                  src={photoSrc(cover.url, 480)}
                  srcSet={photoSrcSet(cover.url, [320, 480, 640])}
                  sizes="(max-width: 900px) 100vw, 240px"
                  alt=""
                  loading="lazy"
                  width={cover.width}
                  height={cover.height}
                />
              )}
              <span className={styles.otherBody}>
                <span className={`tag ${styles.accent}`}>{eyebrow(o)}</span>
                <span className={styles.otherName}>{o.name}</span>
                {o.short && <span className="muted">{o.short}</span>}
                <span className="lk">{view}</span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
