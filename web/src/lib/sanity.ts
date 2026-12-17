import { createClient } from '@sanity/client';
import type { WarehousePriceTable } from '@wingx/pricing';
import { site } from './site';

// Đọc lúc build (trang tĩnh). Dataset công khai nên không cần token.
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'zr3zhc01',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: '2025-01-01',
  useCdn: false,
  perspective: 'published',
});

export interface MapWarehouse {
  code: string;
  name: string;
  slug: string;
  region: string;
  short: string | null;
  dangerousGoods: boolean;
}

export interface SiteSettings {
  email: string;
  hotline: string | null;
  legalName: string | null;
  taxCode: string | null;
  address: string | null;
}

export interface HomeData {
  warehouses: MapWarehouse[];
  priceTable: WarehousePriceTable | null;
  settings: SiteSettings | null;
}

const query = `{
  "warehouses": *[_type == "warehouse" && defined(slug.current)] | order(order asc) {
    code, name, "slug": slug.current, region, short,
    "dangerousGoods": coalesce(dangerousGoods, false)
  },
  "priceTable": *[_id == "warehousePriceTable" && defined(confirmedAt)][0]{ durationBands, "tiers": tiers[]{ minArea, rates } },
  "settings": *[_id == "siteSettings"][0]{ email, hotline, legalName, taxCode, address }
}`;

export async function getHomeData(): Promise<HomeData> {
  // Chỉ cho test và xem thử ở máy: dữ liệu mẫu, giá lấy từ mockup, chưa phải giá đã duyệt.
  if (process.env.WINGX_FIXTURE === 'home') {
    if (site.env !== 'local') throw new Error('WINGX_FIXTURE chỉ dùng ở máy (SITE_ENV=local).');
    const fixture = await import('../../../tests/fixtures/home.json');
    return fixture.default as HomeData;
  }
  return client.fetch<HomeData>(query);
}
