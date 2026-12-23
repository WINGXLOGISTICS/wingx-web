import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { homeText } from '@/content/home';
import { allInOneText } from '@/content/all-in-one';
import { faqText } from '@/content/faq';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath, pagePath } from '@/lib/i18n/routes';
import { quoteHref } from '@/lib/quote-link';
import { WarehouseCards } from '@/components/aio/WarehouseCards';
import styles from '@/components/aio/aio.module.css';
import { InvoiceStage } from '@/components/shared/InvoiceStage';
import { FaqSection } from '@/components/shared/Faq';
import { Plans } from '@/components/shared/Plans';
import { planItems } from '@/content/plans';
import { ServicePicker } from '@/components/shared/ServicePicker';
import { getSiteData } from '@/lib/sanity';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import { serviceJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';
import { glossaryNote } from '@/lib/i18n/glossary';
import { serviceTitle } from '@/lib/transport-view';

// Thân trang trọn gói, dùng chung cho /all-in-one/ và /vi/tron-goi/ (SPEC R14).
export const allInOneMeta = (locale: Locale): Metadata =>
  pageMeta({
    title: allInOneText[locale].meta.title,
    description: allInOneText[locale].meta.description,
    path: pagePath('allInOne', locale),
  });

export async function AllInOnePage({ locale }: { locale: Locale }) {
  const { warehouses, transportServices } = await getSiteData(locale);
  const allInOne = allInOneText[locale];
  const faq = faqText[locale];
  const { hero, invoice, warehouse, transport, port, plans } = allInOne;
  const path = pagePath('allInOne', locale);
  // Tên dịch vụ vận tải lấy từ Sanity (FCL, LCL...): viết đủ ngay dưới tiêu đề khối Vận tải
  // (SPEC R14 mục 8). Không dựa vào hóa đơn mẫu phía trên vì điện thoại ẩn hình đó.
  const transportNote = locale === 'vi' ? glossaryNote(transportServices.map(serviceTitle)) : null;

  return (
    <>
      <BreadcrumbLd trail={[{ name: homeText[locale].pageNames.allInOne, path }]} locale={locale} />
      <JsonLd
        data={serviceJsonLd(
          {
            name: allInOne.page.service,
            serviceType: 'Warehousing, transport and customs clearance',
            path,
            description: allInOne.meta.description,
          },
          site.url,
          locale,
        )}
      />
      <>
        <section className={`wrap g2 ${styles.hero}`}>
          <div className={styles.heroText}>
            <p className="eb eb-live">{hero.eyebrow}</p>
            <h1 className={styles.h1}>{hero.title}</h1>
            <p className={`lead ${styles.dark}`}>{hero.lead}</p>
            <div>
              {/* Popup mở thẳng form Trọn gói (SPEC R18 mục 8). */}
              <a className="btn" href={quoteHref({ service: 'all-in-one' }, locale)}>
                {hero.cta}
              </a>
            </div>
          </div>
          <InvoiceStage
            papers={invoice.papers}
            lines={invoice.lines}
            reply={invoice.reply}
            coordinator={invoice.coordinator}
          />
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
                  <a className="lk" href={localizedPath('warehouse', locale)}>
                    {warehouse.more}
                  </a>
                </div>
                <WarehouseCards warehouses={warehouses} locale={locale} />
              </div>
            )}
            {transportServices.length > 0 && (
              <div className={styles.stack24}>
                <div className={styles.head}>
                  <div className={styles.stack12}>
                    <p className="eb">{transport.eyebrow}</p>
                    <h2 className="h2">{transport.title}</h2>
                    {transportNote && <p className={`muted ${styles.gloss}`}>{transportNote}</p>}
                  </div>
                  <a className="lk" href={localizedPath('transport', locale)}>
                    {transport.more}
                  </a>
                </div>
                <ServicePicker
                  services={transportServices}
                  page="all-in-one"
                  label={transport.label}
                  locale={locale}
                />
              </div>
            )}
            {/* SPEC R18 mục 21: thủ tục hải quan và kéo container từ cảng về kho. */}
            <div className={styles.stack24}>
              <div className={styles.stack12}>
                <p className="eb">{port.eyebrow}</p>
                <h2 className="h2">{port.title}</h2>
              </div>
              <ul className={`g2 ${styles.port}`}>
                {port.items.map((p) => (
                  <li key={p.title} className={styles.portItem}>
                    <img src={`/icons/${p.icon}`} alt="" width={56} height={56} />
                    <div>
                      <h3 className={styles.portTitle}>{p.title}</h3>
                      <p className="muted">{p.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <Plans
          eyebrow={plans.eyebrow}
          title={plans.title}
          lead={plans.lead}
          cta={plans.cta}
          items={planItems(warehouses.length, locale)}
          locale={locale}
        />
        {/* SPEC R20 mục 2. */}
        <FaqSection eyebrow={faq.eyebrow} title={faq.allInOne.title} items={faq.allInOne.items} />
      </>
    </>
  );
}
