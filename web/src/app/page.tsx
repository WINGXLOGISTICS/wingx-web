import type { Metadata } from 'next';
import { homeTitle, pageMeta, siteDescription } from '@/lib/seo';
import { Estimate } from '@/components/home/Estimate';
import { Network } from '@/components/home/Network';
import { Hero, HowItWorks, Services, WhyOnePartner } from '@/components/home/StaticSections';
import { Values } from '@/components/home/Values';
import { lowestRate } from '@/lib/estimate-view';
import { getSiteData } from '@/lib/sanity';

export const metadata: Metadata = pageMeta({
  title: homeTitle,
  absoluteTitle: true,
  description: siteDescription,
  path: '/',
});

export default async function Home() {
  const { warehouses, priceTable } = await getSiteData();

  return (
    <>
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
