import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { homeText } from '@/content/home';
import { faqText } from '@/content/faq';
import { LICENCES_ANCHOR } from '@/content/legal';
import { transportText } from '@/content/transport';
import type { Locale } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/routes';
import { quoteHref } from '@/lib/quote-link';
import { CtaBand } from '@/components/shared/CtaBand';
import { FaqSection } from '@/components/shared/Faq';
import { ServicePicker } from '@/components/shared/ServicePicker';
import { Stats } from '@/components/shared/Stats';
import { Licences } from '@/components/transport/Licences';
import styles from '@/components/transport/transport.module.css';
import { companyFacts } from '@/lib/legal';
import { getSiteData } from '@/lib/sanity';
import { transportFaqData } from '@/lib/faq-data';
import { statsFor } from '@/lib/transport-view';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import { serviceJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

// Thân trang vận tải, dùng chung cho /transport/ và /vi/van-tai/ (SPEC R14).
export const transportMeta = (locale: Locale): Metadata =>
  pageMeta({
    title: transportText[locale].meta.title,
    description: transportText[locale].meta.description,
    path: pagePath('transport', locale),
  });

export async function TransportPage({ locale }: { locale: Locale }) {
  const { transportServices, stats, settings } = await getSiteData(locale);
  const transport = transportText[locale];
  const faq = faqText[locale];
  const path = pagePath('transport', locale);
  const company = companyFacts(settings);
  const pageStats = statsFor(stats, 'transport');
  // 4 kiểu đang chạy, theo thứ tự cố định; dịch vụ chưa có câu mô tả thì bỏ.
  const glance = transport.hero.glanceCodes.flatMap((code) =>
    transportServices.filter((t) => t.code === code && t.status === 'live' && t.summary),
  );

  return (
    <>
      <BreadcrumbLd
        trail={[{ name: homeText[locale].pageNames.transport, path }]}
        locale={locale}
      />
      <JsonLd
        data={serviceJsonLd(
          {
            name: transport.page.service,
            serviceType: 'Freight transport',
            path,
            description: transport.meta.description,
          },
          site.url,
          locale,
        )}
      />
      <>
        <section
          className={`wrap ${styles.hero} ${pageStats.length || glance.length ? '' : styles.heroSolo}`}
        >
          <div className={styles.heroText}>
            <p className="eb eb-live">{transport.hero.eyebrow}</p>
            <h1 className={styles.h1}>{transport.hero.title}</h1>
            {/* Câu ngắn, danh sách dịch vụ, câu mời (SPEC R18 mục 26). */}
            <div className={`lead ${styles.dark} ${styles.intro}`}>
              <p id="transport-intro">{transport.hero.lead}</p>
              <ul className="bullets" aria-labelledby="transport-intro">
                {transport.hero.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p>{transport.hero.after}</p>
            </div>
            <div className={styles.actions}>
              {/* Popup mở thẳng form Vận tải (SPEC R18 mục 8). */}
              <a className="btn" href={quoteHref({ service: 'transport' }, locale)}>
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
              <Stats stats={pageStats} className={`glass ${styles.stats}`} locale={locale} />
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
                locale={locale}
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
                    {transport.page.step} {String(i + 1).padStart(2, '0')}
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
                        {c.yes ? transport.page.yes : transport.page.no}
                      </span>
                    </p>
                    <p className="muted">{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* SPEC R21 mục 4: giấy phép công khai, ngay trên Hỏi đáp. */}
        {company.licence && (
          <Licences
            id={LICENCES_ANCHOR}
            items={transport.licences.items(
              locale === 'vi' ? company.nameVi : company.nameEn,
              company.licence,
            )}
            close={transport.licences.close}
          />
        )}

        {/* SPEC R20 mục 2: hỏi đáp, số liệu lấy từ danh sách dịch vụ trong Sanity. */}
        <FaqSection
          eyebrow={faq.eyebrow}
          title={faq.transport.title}
          items={faq.transport.items(transportFaqData(transportServices))}
        />

        <CtaBand
          {...transport.band}
          locale={locale}
          href={quoteHref({ service: 'transport' }, locale)}
        />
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
