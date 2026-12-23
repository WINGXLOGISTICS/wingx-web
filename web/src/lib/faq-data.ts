// Số liệu cho mục hỏi đáp (SPEC R20 mục 2), lấy từ dữ liệu Sanity đang hiện trên cùng trang.
import type { TransportFaqData, WarehouseFaqData } from '../content/faq';
import { approxKm } from './i18n/format';
import type { Locale } from './i18n/locales';
import type { TransportService, Warehouse } from './sanity';
import { HUB_TARGETS, hubLabel } from './warehouse-services';

type FaqWarehouse = Pick<
  Warehouse,
  'name' | 'serviceTags' | 'dangerousGoods' | 'minLeaseMonths' | 'hubDistances'
>;

/** Kho hóa chất, hàng nguy hiểm: ô serviceTags mới, hoặc ô dangerousGoods cũ. */
export const isChemical = (w: Pick<Warehouse, 'serviceTags' | 'dangerousGoods'>): boolean =>
  w.serviceTags.includes('dg-chemical') || w.dangerousGoods;

export function warehouseFaqData(
  list: FaqWarehouse[],
  priceFrom: number | null,
  leaseMonths: number | null,
  l: Locale,
): WarehouseFaqData {
  const dg = list.find(isChemical);
  const nearest: WarehouseFaqData['nearest'] = [];
  for (const target of HUB_TARGETS) {
    const best = list
      .flatMap((w) =>
        w.hubDistances.filter((d) => d.target === target).map((d) => ({ name: w.name, km: d.km })),
      )
      .sort((a, b) => a.km - b.km)[0];
    if (!best) continue;
    const hub = { name: hubLabel(target, l), km: approxKm(best.km, l) };
    const same = nearest.find((n) => n.warehouse === best.name);
    if (same) same.hubs.push(hub);
    else nearest.push({ warehouse: best.name, hubs: [hub] });
  }
  return {
    names: list.map((w) => w.name),
    priceFrom,
    leaseMonths,
    chemical: dg
      ? {
          name: dg.name,
          leaseMonths:
            dg.minLeaseMonths && dg.minLeaseMonths > (leaseMonths ?? 0) ? dg.minLeaseMonths : null,
        }
      : null,
    nearest,
  };
}

/** Chữ đứng giữa câu: "Theo container" → "theo container", "From Ho Chi Minh City" → "from …". */
const midSentence = (t: string) => t.trim().replace(/^(Theo|Từ|Per|From) /, (m) => m.toLowerCase());

export function transportFaqData(
  services: Pick<TransportService, 'name' | 'code' | 'status' | 'coverage' | 'pricing'>[],
): TransportFaqData {
  const live = services.filter((s) => s.status === 'live');
  return {
    routes: live.flatMap((s) => (s.coverage ? [`${s.name}: ${midSentence(s.coverage)}`] : [])),
    pricing: live.flatMap((s) => (s.pricing ? [`${s.code} ${midSentence(s.pricing)}`] : [])),
  };
}
