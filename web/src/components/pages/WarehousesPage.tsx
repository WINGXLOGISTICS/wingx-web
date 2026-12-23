import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { homeText } from '@/content/home';
import { faqText } from '@/content/faq';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import { localizedWarehousePath, pagePath } from '@/lib/i18n/routes';
import { FaqSection } from '@/components/shared/Faq';
import { Plans } from '@/components/shared/Plans';
import { planItems } from '@/content/plans';
import {
  FilteredStrip,
  ServiceFilter,
  ServiceFilterProvider,
} from '@/components/warehouse/ServiceFilter';
import { FreeSpaceLead } from '@/components/warehouse/FreeSpace';
import styles from '@/components/warehouse/landing.module.css';
import { getSiteData, type Warehouse } from '@/lib/sanity';
import { photoSrc, photoSrcSet } from '@/lib/warehouse-view';
import { warehouseName } from '@/lib/warehouse-label';
import { serviceLabel } from '@/lib/warehouse-services';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import { warehouseFaqData } from '@/lib/faq-data';
import { warehousesDescription } from '@/lib/page-lead';
import { lowestRate, serviceJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

// Thân trang danh sách kho, dùng chung cho /warehouse/ và /vi/kho-bai/ (SPEC R14).
export async function warehousesMeta(locale: Locale): Promise<Metadata> {
  const { warehouses, priceTable } = await getSiteData(locale);
  return pageMeta({
    title: warehouseText[locale].landing.meta.title,
    description: describe(warehouses, priceTable, locale),
    path: pagePath('warehouse', locale),
  });
}

/** Mô tả trang có số (SPEC R13 mục 6). */
function describe(list: Warehouse[], table: Parameters<typeof lowestRate>[0], locale: Locale) {
  return warehousesDescription(list.length, lowestRate(table), locale);
}

/**
 * Diện tích trống chung của mọi kho, nếu kho nào cũng có cùng số và cùng ngày kiểm tra.
 * SPEC R18 mục 17: có kho ghi diện tích bằng chữ (areaNote) thì không hiện số.
 */
function sharedArea(list: Warehouse[]) {
  if (list.some((w) => w.areaNote)) return { area: null, asOf: null };
  const keys = new Set(list.map((w) => `${w.availableArea}|${w.availableAreaAsOf}`));
  const [w] = list;
  return keys.size === 1 && w?.availableArea != null && w.availableAreaAsOf
    ? { area: w.availableArea, asOf: w.availableAreaAsOf }
    : { area: null, asOf: null };
}

export async function WarehousesPage({ locale }: { locale: Locale }) {
  const { warehouses, priceTable } = await getSiteData(locale);
  const { landing, detail } = warehouseText[locale];
  const path = pagePath('warehouse', locale);
  const count = warehouses.length;
  const faq = faqText[locale];

  return (
    <>
      <BreadcrumbLd
        trail={[{ name: homeText[locale].pageNames.warehouse, path }]}
        locale={locale}
      />
      <JsonLd
        data={serviceJsonLd(
          {
            name: landing.meta.service,
            serviceType: 'Warehousing',
            path,
            description: landing.hero.title,
            priceFrom: lowestRate(priceTable),
          },
          site.url,
          locale,
        )}
      />
      <ServiceFilterProvider>
        <section className={`wrap ${styles.hero}`}>
          <div className={styles.heroText}>
            <p className="eb eb-live">{landing.hero.eyebrow}</p>
            <h1 className={styles.h1}>{landing.hero.title}</h1>
            <FreeSpaceLead
              count={count}
              priceFrom={lowestRate(priceTable)}
              locale={locale}
              {...sharedArea(warehouses)}
            />
          </div>
          {count > 0 && (
            <ServiceFilter
              items={warehouses.map((w) => ({ slug: w.slug, serviceTags: w.serviceTags }))}
              locale={locale}
            />
          )}
        </section>

        {count > 0 && (
          <section className="section">
            <div className={`wrap ${styles.stack}`}>
              <FilteredStrip
                locale={locale}
                cards={warehouses.map((w) => ({
                  slug: w.slug,
                  serviceTags: w.serviceTags,
                  card: <Card w={w} locale={locale} view={detail.view} />,
                }))}
              />
            </div>
          </section>
        )}

        <Plans
          eyebrow={landing.plans.eyebrow}
          title={landing.plans.title}
          lead={landing.plans.lead}
          cta={landing.plans.cta}
          items={planItems(count, locale)}
          locale={locale}
        />
        {count > 0 && (
          <FaqSection
            eyebrow={faq.eyebrow}
            title={faq.warehouse.title}
            items={faq.warehouse.items(
              warehouseFaqData(
                warehouses,
                lowestRate(priceTable),
                priceTable?.durationBands[0] ?? null,
                locale,
              ),
            )}
          />
        )}
      </ServiceFilterProvider>
    </>
  );
}

/** Thẻ kho: chỉ nhãn dịch vụ, không thông số; cả thẻ là một link (SPEC R18 mục 18). */
function Card({ w, locale, view }: { w: Warehouse; locale: Locale; view: string }) {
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
        <h3 className={styles.h3}>
          <a className={styles.cardLink} href={localizedWarehousePath(w.slug, locale)}>
            {warehouseName(w.name, locale)}
          </a>
        </h3>
        {w.serviceTags.length > 0 && (
          <ul className={styles.tags}>
            {w.serviceTags.map((c) => (
              <li key={c}>{serviceLabel(c, locale)}</li>
            ))}
          </ul>
        )}
        <span className="lk" aria-hidden="true">
          {view}
        </span>
      </div>
    </article>
  );
}
