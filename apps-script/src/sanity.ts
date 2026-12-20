/** Đọc bảng giá, danh sách kho, thông tin công ty từ Sanity (cache 10 phút). */
import type { SanityData } from './lead';

// Địa chỉ và tên kho là ô hai ngôn ngữ { en, vi } từ R14 (PR d, g); chữ cũ vẫn đọc được để đẩy script trước khi chuyển dữ liệu.
export const QUERY = `{
  "priceTable": *[_id == "warehousePriceTable" && defined(confirmedAt)][0]{ durationBands, "tiers": tiers[]{ minArea, maxArea, rates } },
  "warehouses": *[_type == "warehouse" && defined(slug.current)]{ code, "name": coalesce(name.en, name), "nameVi": coalesce(name.vi, name.en, name), "slug": slug.current, "dangerousGoods": coalesce(dangerousGoods, false) },
  "settings": *[_id == "siteSettings"][0]{ hotline, legalName, "address": coalesce(address.en, address) }
}`;

export function sanityData(url: string | null): SanityData {
  if (!url) return { priceTable: null, warehouses: [] };
  const cache = CacheService.getScriptCache();
  const hit = cache.get('sanity');
  if (hit) return JSON.parse(hit) as SanityData;
  const res = UrlFetchApp.fetch(`${url}?query=${encodeURIComponent(QUERY)}`, {
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) return { priceTable: null, warehouses: [] };
  const data = JSON.parse(res.getContentText()).result as SanityData;
  cache.put('sanity', JSON.stringify(data), 600);
  return data;
}
