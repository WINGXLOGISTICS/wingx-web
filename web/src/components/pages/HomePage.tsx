import type { Metadata } from 'next';
import { jsonLdScript, lowestRate, organizationJsonLd, pageMeta, seoText } from '@/lib/seo';
import { Different } from '@/components/home/Different';
import { Network } from '@/components/home/Network';
import { Hero, HowItWorks, Services, WhyOnePartner } from '@/components/home/StaticSections';
import { LatestInsights } from '@/components/home/LatestInsights';
import { Values } from '@/components/home/Values';
import { latestPosts } from '@/lib/blog';
import type { Locale } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/routes';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';

// Thân trang chủ, dùng chung cho / và /vi/ (SPEC R14).
export const homeMeta = (locale: Locale): Metadata =>
  pageMeta({
    title: seoText[locale].homeTitle,
    absoluteTitle: true,
    description: seoText[locale].siteDescription,
    path: pagePath('home', locale),
  });

export async function HomePage({ locale }: { locale: Locale }) {
  const { warehouses, priceTable, settings, posts } = await getSiteData(locale);
  // SPEC R16 mục 11: bài của ngôn ngữ trang (R14 e); chưa có bài thì ẩn khối.
  const latest = latestPosts(posts);

  return (
    <>
      {/* SPEC R11: WingX là ai, cho Google và công cụ AI. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(organizationJsonLd(settings, site.url, locale, site.officeHours)),
        }}
      />
      <Hero locale={locale} />
      <WhyOnePartner locale={locale} />
      <Services fromRate={lowestRate(priceTable) ?? undefined} locale={locale} />
      {/* SPEC R18 mục 15: thay khối ước tính giá. */}
      <Different locale={locale} />
      {/* Bản đồ cần danh sách kho từ Sanity (SPEC R2, khối 6). */}
      {warehouses.length > 0 && <Network warehouses={warehouses} locale={locale} />}
      <HowItWorks locale={locale} />
      <Values locale={locale} />
      {latest.length > 0 && <LatestInsights posts={latest} locale={locale} />}
    </>
  );
}
