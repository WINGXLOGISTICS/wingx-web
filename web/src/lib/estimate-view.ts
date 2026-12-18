import { estimateWarehouse, type WarehousePriceTable } from '@wingx/pricing';

export interface EstimateLines {
  rateLine: string;
  total: string;
  perLine: string;
  hasPrice: boolean;
}

const fmt = (n: number) => n.toLocaleString('en-US');

/**
 * Chữ hiển thị trong ô ước tính giá. Chữ lấy theo mockup Main.dc.html ('home')
 * và WarehouseDetail.dc.html ('detail': trang đã ghi tên kho nên không lặp lại).
 */
export function estimateLines(
  table: WarehousePriceTable,
  warehouse: { name: string; dangerousGoods: boolean },
  input: { area: number; months: number },
  variant: 'home' | 'detail' = 'home',
): EstimateLines {
  const result = estimateWarehouse(table, { ...input, dangerousGoods: warehouse.dangerousGoods });
  if (result.kind === 'estimate') {
    const rate = `${fmt(result.ratePerM2)} VND/m²/month × ${fmt(input.area)} m²`;
    return {
      rateLine: variant === 'home' ? `${warehouse.name}: ${rate}` : rate,
      total: `${fmt(result.monthlyTotal)} VND`,
      perLine:
        variant === 'home' ? 'per month, reference price, excl. VAT' : 'per month, excl. VAT',
      hasPrice: true,
    };
  }
  return {
    rateLine:
      result.reason === 'dangerous-goods'
        ? 'Dangerous goods are quoted by email after we review your MSDS.'
        : result.reason === 'outside-tiers'
          ? `For ${fmt(input.area)} m² we quote by email.`
          : `Under ${fmt(minArea(table))} m²? We quote by email.`,
    total: 'Ask us',
    perLine: 'We reply by email as soon as possible',
    hasPrice: false,
  };
}

const minArea = (table: WarehousePriceTable) => Math.min(...table.tiers.map((t) => t.minArea));

/** Giá thấp nhất trong bảng, cho dòng "From … VND/m²/month". */
export function lowestRate(table: WarehousePriceTable): number | undefined {
  const all = table.tiers.flatMap((t) => t.rates).filter((r) => r > 0);
  return all.length ? Math.min(...all) : undefined;
}
