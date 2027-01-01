import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { quoteHref } from '@/lib/quote-link';
import type { WarehousePriceTable } from '@wingx/pricing';
import type { LeadInput } from '@/lib/page-lead';
import { lowestRate, pageMeta, serviceJsonLd, warehouseOgImage } from '@/lib/seo';
import { warehouseDescription, warehouseRentName, warehouseTitle } from '@/lib/warehouse-seo';
import { leaseText, minLeaseMonths } from '@/lib/lease';
import { isChemical } from '@/lib/faq-data';
import { notFound } from 'next/navigation';
import { homeText } from '@/content/home';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import { pagePath, warehousePath } from '@/lib/i18n/routes';
import { FreeSpaceFact, WarehouseLeadLine } from '@/components/warehouse/FreeSpace';
import { Gallery } from '@/components/warehouse/Gallery';
import { PickScroll, QuoteBar } from '@/components/warehouse/QuoteBar';
import { Story } from '@/components/warehouse/Story';
import styles from '@/components/warehouse/warehouse.module.css';
import { getSiteData, type Warehouse } from '@/lib/sanity';
import { eyebrow, otherWarehouses, photoSrc, photoSrcSet } from '@/lib/warehouse-view';
import { warehouseName } from '@/lib/warehouse-label';
import { serviceLabel } from '@/lib/warehouse-services';
import { distanceView } from '@/lib/distance-view';
import { warehouseSpecs } from '@/lib/warehouse-story';
import { glossaryNote } from '@/lib/i18n/glossary';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import { site } from '@/lib/site';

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

/** Dữ liệu cho tiêu đề, mô tả và schema dịch vụ (SPEC R20 mục 1, 3): đúng số đang hiện trên trang. */
const seoInput = (w: Warehouse, table: WarehousePriceTable | null) => ({
  name: w.name,
  locality: w.locality,
  region: w.region,
  area: w.area,
  chemical: isChemical(w),
  priceFrom: lowestRate(table),
  flexible: Boolean(w.areaNote),
  leaseMonths: minLeaseMonths(w),
  hubs: w.hubDistances,
});

/** Mô tả viết riêng trong Sanity (SPEC R23); chưa có thì câu dựng tự động (SPEC R20). */
const description = (w: Warehouse, table: WarehousePriceTable | null, locale: Locale) =>
  w.seoDescription ?? warehouseDescription(seoInput(w, table), locale);

export async function warehouseMeta({ params }: Props, locale: Locale): Promise<Metadata> {
  const { warehouse: w, priceTable } = await find(params, locale);
  const seo = seoInput(w, priceTable);
  return pageMeta({
    title: warehouseTitle(seo, locale),
    description: description(w, priceTable, locale),
    path: warehousePath(w.slug, locale),
    image: warehouseOgImage(w.photos, w.name),
  });
}

export async function WarehouseDetailPage({ params, locale }: Props & { locale: Locale }) {
  const { warehouse: w, warehouses, priceTable } = await find(params, locale);
  const { detail } = warehouseText[locale];
  const home = pagePath('warehouse', locale);
  const here = (slug: string) => warehousePath(slug, locale);
  const name = detail.title(w.name);
  const dist = distanceView(w, locale);
  const seo = seoInput(w, priceTable);
  // Dịch vụ: ô mới serviceTags; dữ liệu cũ chưa có thì dùng danh sách cũ.
  const services = w.serviceTags.length
    ? w.serviceTags.map((c) => ({ name: serviceLabel(c, locale), code: null }))
    : w.services;
  // Bản Việt: viết đủ từ viết tắt trong chữ lấy từ dữ liệu, ngay trước lần đầu (SPEC R14 mục 8).
  // Phần giới thiệu (SPEC R23) đứng trước: từ viết tắt trong tiêu đề viết đủ ngay dưới tiêu đề.
  // Ô số liệu đứng trước thẻ dịch vụ: từ trong ô (nếu có) viết đủ dưới tiêu đề, phần còn lại dưới nhãn dịch vụ.
  const { story } = w;
  const specs = warehouseSpecs(w.specs, locale);
  const storyText = story
    ? [story.title, story.intro, ...story.sections.flatMap((s) => [s.heading, s.body])].filter(
        isText,
      )
    : [];
  // Câu mở đầu (SPEC R25) đứng đầu trang: từ đã viết đủ ở đó thì bên dưới chỉ viết tắt.
  const intro = [w.pageIntro].filter(isText);
  const storyGloss = locale === 'vi' ? glossaryNote([...intro, ...storyText]) : null;
  const seen = [...intro, storyGloss, ...storyText].filter(isText);
  const tileGloss =
    locale === 'vi' ? glossaryNote([...seen, ...[w.cargo, w.loading].filter(isText)]) : null;
  const gloss =
    locale === 'vi'
      ? glossaryNote(
          [...seen, tileGloss, detail.facts.fire, w.fire, w.security, w.systems]
            .concat(services.flatMap((s) => [s.name, s.code]))
            .filter(isText),
        )
      : null;
  // An toàn và hệ thống: chữ nguyên từ Sanity, dòng trống bỏ.
  const checks = [
    { label: detail.facts.fire, value: w.fire },
    { label: detail.facts.security, value: w.security },
    { label: detail.facts.systems, value: w.systems },
  ].filter((c): c is { label: string; value: string } => isText(c.value));

  return (
    <>
      <BreadcrumbLd
        trail={[
          { name: homeText[locale].pageNames.warehouse, path: home },
          { name, path: here(w.slug) },
        ]}
        locale={locale}
      />
      {/* SPEC R20 mục 3: dịch vụ cho thuê kho của WingX tại kho này, không phải chi nhánh. */}
      <JsonLd
        data={serviceJsonLd(
          {
            name: warehouseRentName(w.name, seo.chemical, locale),
            serviceType: 'Warehousing',
            path: here(w.slug),
            description: description(w, priceTable, locale),
            priceFrom: seo.priceFrom,
            place: w.area ?? w.region,
          },
          site.url,
          locale,
        )}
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
          <h1 className={styles.h1}>{w.pageHeading ?? name}</h1>
          {w.pageIntro && <p className={styles.intro}>{w.pageIntro}</p>}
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

        {story && <Story story={story} gloss={storyGloss} locale={locale} />}

        <div className={`wrap ${styles.below}`}>
          {/* SPEC R18 mục 19, mẫu A: 4 ô số liệu, rồi 2 thẻ (dịch vụ và an toàn; khoảng cách). */}
          <section aria-labelledby="facts">
            <h2 id="facts" className={styles.h3}>
              {detail.facts.title}
            </h2>
            {tileGloss && <p className={`muted ${styles.gloss}`}>{tileGloss}</p>}
            <dl className={styles.facts}>
              {w.areaNote ? (
                <Fact label={detail.facts.area} icon="storage">
                  {w.areaNote}
                </Fact>
              ) : (
                <FreeSpaceFact
                  area={w.availableArea}
                  asOf={w.availableAreaAsOf}
                  label={detail.facts.space}
                  note={detail.facts.spaceNote}
                  locale={locale}
                  style={iconStyle('storage')}
                  classes={{
                    fact: styles.fact ?? '',
                    big: styles.value ?? '',
                    small: styles.small ?? '',
                  }}
                />
              )}
              <Fact label={detail.facts.minLease} icon="schedule">
                {leaseText(minLeaseMonths(w), locale)}
              </Fact>
              <Fact label={detail.facts.cargo} icon="pallet">
                {w.cargo}
              </Fact>
              <Fact label={detail.facts.loading} icon="trucking">
                {w.loading}
              </Fact>
            </dl>
            {specs.length > 0 && (
              <dl className={styles.specs}>
                {specs.map((s) => (
                  <div key={s.label}>
                    <dt className="muted">{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
          <div className={styles.cards}>
            {(services.length > 0 || w.note || checks.length > 0) && (
              <section aria-labelledby="services" className={styles.card}>
                <h2 id="services" className={styles.h3}>
                  {detail.services}
                </h2>
                {/* Dòng thuật ngữ đứng trước trong mã (lần đầu viết đủ, R14 mục 8), hiện ngay dưới nhãn. */}
                <div className={styles.pillBox}>
                  {gloss && <p className={`muted ${styles.gloss}`}>{gloss}</p>}
                  {services.length > 0 && (
                    <ul className={styles.pills}>
                      {services.map((s) => (
                        <li key={s.name}>
                          {s.name}
                          {s.code && (
                            <>
                              {' '}
                              <span className={styles.code}>{s.code}</span>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {w.note && <p className={styles.note}>{w.note}</p>}
                {checks.length > 0 && (
                  <>
                    <h3 className={styles.sub}>{detail.facts.safety}</h3>
                    <ul className={styles.checks}>
                      {checks.map((c) => (
                        <li key={c.label}>
                          <span className={`muted ${styles.small}`}>{c.label}</span>
                          <span className={styles.value}>{c.value}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}
            {dist && (
              <section aria-labelledby="distances" className={styles.card}>
                <h2 id="distances" className={styles.h3}>
                  {detail.distances.title}
                </h2>
                <ul className={styles.dist}>
                  {dist.rows.map((r) => (
                    <li key={r.target}>
                      <span>{r.label}</span>
                      <span className={styles.bar} aria-hidden="true">
                        <span style={{ width: `${Math.round(r.share * 100)}%` }} />
                      </span>
                      <span className={styles.km}>{r.km}</span>
                    </li>
                  ))}
                </ul>
                <p className={`muted ${styles.gloss}`}>{dist.note}</p>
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

const isText = (t: string | null | undefined): t is string => !!t;

/** Icon utility một màu (mặt nạ CSS ở dt, theo màu chữ): file trong public/icons, chép từ gói hand-off. */
const iconStyle = (name: string) =>
  ({ '--icon': `url(/icons/wingx-${name}-midnight.svg)` }) as CSSProperties;

function Fact({
  label,
  children,
  icon,
}: {
  label: string;
  children: React.ReactNode;
  icon: string;
}) {
  // Ô trống trong Sanity thì không hiện (SPEC R3, khối 4).
  if (children == null || children === '') return null;
  return (
    <div className={styles.fact} style={iconStyle(icon)}>
      <dt className="muted">{label}</dt>
      <dd className={styles.value}>{children}</dd>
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
