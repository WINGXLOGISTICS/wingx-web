import type { Metadata } from 'next';
import { homeTitle, jsonLdScript, organizationJsonLd, pageMeta, siteDescription } from '@/lib/seo';
import { Estimate } from '@/components/home/Estimate';
import { Network } from '@/components/home/Network';
import { Hero, HowItWorks, Services, WhyOnePartner } from '@/components/home/StaticSections';
import { Values } from '@/components/home/Values';
import { lowestRate } from '@/lib/estimate-view';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: homeTitle,
  absoluteTitle: true,
  description: siteDescription,
  path: '/',
});

export default async function Home() {
  const { warehouses, priceTable, settings } = await getSiteData();

  return (
    <>
      {/* SPEC R11: WingX là ai, cho Google và công cụ AI. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd(settings, site.url)) }}
      />
      <Hero />
      <WhyOnePartner />
      <Services fromRate={priceTable ? lowestRate(priceTable) : undefined} />
      {/* Khối giá chỉ hiện khi có bảng giá đã xác nhận và có kho (SPEC R2, khối 5). */}
      {priceTable && warehouses.length > 0 && (
        <Estimate table={priceTable} warehouses={warehouses} />
      )}
      {/* Bản đồ cần danh sách kho từ Sanity (SPEC R2, khối 6). */}
      {warehouses.length > 0 && <Network warehouses={warehouses} />}
      <HowItWorks />
      <Values />
    </>
  );
}
