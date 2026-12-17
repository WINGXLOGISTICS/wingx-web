import { Hero, HowItWorks, Services, WhyOnePartner } from '@/components/home/StaticSections';
import { Values } from '@/components/home/Values';
import { lowestRate } from '@/lib/estimate-view';
import { getHomeData } from '@/lib/sanity';

export default async function Home() {
  const { priceTable } = await getHomeData();

  return (
    <>
      <Hero />
      <WhyOnePartner />
      <Services fromRate={priceTable ? lowestRate(priceTable) : undefined} />
      <HowItWorks />
      <Values />
    </>
  );
}
