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
import styles from '@/components/warehouse/warehouse.module.css';
import { getSiteData, type Warehouse } from '@/lib/sanity';
import { eyebrow, otherWarehouses, photoSrc, photoSrcSet } from '@/lib/warehouse-view';
import { warehouseName } from '@/lib/warehouse-label';
import { hubLabel, serviceLabel } from '@/lib/warehouse-services';
import { approxKm, formatDate } from '@/lib/i18n/format';
import { glossaryNote } from '@/lib/i18n/glossary';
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

// SPEC R18 mục 16, 17: có diện tích bằng chữ thì bỏ số; có khoảng cách mới thì bỏ ô cũ.
const leadInput = (w: Warehouse, table: WarehousePriceTable | null): LeadInput => ({
  area: w.areaNote ? null : w.availableArea,
  asOf: w.areaNote ? null : w.availableAreaAsOf,
  priceFrom: lowestRate(table),
  place: w.area,
  distances: w.hubDistances.length ? null : w.distances,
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
  const name = detail.title(w.name);
  // Dịch vụ: ô mới serviceTags; dữ liệu cũ chưa có thì dùng danh sách cũ.
  const services = w.serviceTags.length
    ? w.serviceTags.map((c) => ({ name: serviceLabel(c, locale), code: null }))
    : w.services;
  // Bản Việt: viết đủ từ viết tắt trong chữ lấy từ dữ liệu, ngay trước lần đầu (SPEC R14 mục 8).
  const gloss =
    locale === 'vi'
      ? glossaryNote(
          [detail.facts.fire, w.fire, w.security, w.loading, w.cargo, w.systems]
            .concat(services.flatMap((s) => [s.name, s.code]))
            .filter((t): t is string => !!t),
        )
      : null;

  return (
    <>
      <BreadcrumbLd
        trail={[
          { name: homeText[locale].pageNames.warehouse, path: home },
          { name, path: here(w.slug) },
        ]}
        locale={locale}
      />
      <>
        <div className={`wrap ${styles.head}`}>
          <nav aria-label="Breadcrumb" className={styles.crumb}>
            <a href={home}>{detail.crumb}</a> / {w.region} / {name}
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
          <h1 className={styles.h1}>{name}</h1>
          <WarehouseLeadLine className="muted" input={leadInput(w, priceTable)} locale={locale} />
        </div>

        <div className={`wrap ${styles.top}`}>
          <Gallery name={w.name} photos={w.photos} mapUrl={w.mapUrl} locale={locale} />
          <aside className={styles.side}>
            <h2 className={styles.sideTitle}>{detail.side.title}</h2>
            <p className={`muted ${styles.sideText}`}>{detail.side.text}</p>
            <a
              id="quote-cta"
              className={`btn ${styles.cta}`}
              href={quoteHref({ service: 'warehouse', warehouse: w.slug }, locale)}
            >
              {detail.side.cta}
            </a>
            <p className={`muted ${styles.reply}`}>{detail.side.reply}</p>
          </aside>
        </div>
        <PickScroll navId="warehouse-pick" />
        <QuoteBar
          name={name}
          href={quoteHref({ service: 'warehouse', warehouse: w.slug }, locale)}
          locale={locale}
        />

        <div className={`wrap ${styles.below}`}>
          <section aria-labelledby="facts">
            <h2 id="facts" className={styles.h3}>
              {detail.facts.title}
            </h2>
            {gloss && <p className={`muted ${styles.gloss}`}>{gloss}</p>}
            <dl className={styles.facts}>
              {w.areaNote ? (
                <Fact label={detail.facts.area}>{w.areaNote}</Fact>
              ) : (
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
              )}
              <Fact label={detail.facts.fire}>{w.fire}</Fact>
              <Fact label={detail.facts.security}>{w.security}</Fact>
              <Fact label={detail.facts.loading}>{w.loading}</Fact>
              <Fact label={detail.facts.cargo}>{w.cargo}</Fact>
              {w.minLeaseMonths != null ? (
                <Fact label={detail.facts.minLease} mono>
                  {month(w.minLeaseMonths)}
                </Fact>
              ) : (
                rentFrom != null && (
                  <Fact label={detail.facts.rentFrom} mono>
                    {month(rentFrom)}
                  </Fact>
                )
              )}
              <Fact label={detail.facts.systems} wide>
                {w.systems}
              </Fact>
            </dl>
          </section>
          <div className={styles.side}>
            {(services.length > 0 || w.note) && (
              <section aria-labelledby="services">
                <h2 id="services" className={styles.h3}>
                  {detail.services}
                </h2>
                {services.length > 0 && (
                  <ul className={styles.services}>
                    {services.map((s) => (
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
            {w.distancesAsOf && w.hubDistances.length > 0 && (
              <section aria-labelledby="distances">
                <h2 id="distances" className={styles.h3}>
                  {detail.distances.title}
                </h2>
                <ul className={styles.services}>
                  {w.hubDistances.map((d) => (
                    <li key={d.target}>
                      <span>{hubLabel(d.target, locale)}</span>
                      <span className="mono">{approxKm(d.km, locale)}</span>
                    </li>
                  ))}
                </ul>
                <p className={`muted ${styles.gloss}`}>
                  {detail.distances.note(formatDate(w.distancesAsOf, locale))}
                </p>
              </section>
            )}
          </div>
        </div>

        <Others
          list={otherWarehouses(warehouses, w.slug)}
          href={here}
          title={detail.others}
          view={detail.view}
          locale={locale}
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
  locale,
}: {
  list: Warehouse[];
  href: (slug: string) => string;
  title: string;
  view: string;
  locale: Locale;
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
                <span className={styles.otherName}>{warehouseName(o.name, locale)}</span>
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
