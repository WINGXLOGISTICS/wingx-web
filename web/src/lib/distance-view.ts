// Khoảng cách từ kho tới 4 điểm (SPEC R18 mục 16). Một chỗ cho các dòng và chú thích,
// dùng chung cho trang từng kho và bản đồ Home. Test: distance-view.test.ts.
import type { Locale } from './i18n/locales';
import { approxKm, formatDate } from './i18n/format';
import { hubLabel, type HubDistance, type HubTarget } from './warehouse-services';

export interface DistanceView {
  /** "cảng Cát Lái" / "khoảng 35 km"; value: số km; share: km / km lớn nhất (0–1), độ dài thanh ngang. */
  rows: { target: HubTarget; label: string; km: string; value: number; share: number }[];
  /** "Khoảng cách đường bộ ước tính, Google Maps, 20/12/2026" (đúng chữ SPEC). */
  note: string;
}

const NOTE: Record<Locale, string> = {
  en: 'Estimated road distance, Google Maps',
  vi: 'Khoảng cách đường bộ ước tính, Google Maps',
};

/** Null khi không có ngày đo hoặc không có số (dữ liệu cũ): ẩn khối, không để chữ giữ chỗ. */
export function distanceView(
  w: { hubDistances?: HubDistance[]; distancesAsOf?: string | null },
  l: Locale,
): DistanceView | null {
  const list = w.hubDistances ?? [];
  if (!w.distancesAsOf || list.length === 0) return null;
  const max = Math.max(...list.map((d) => d.km));
  return {
    rows: list.map((d) => ({
      target: d.target,
      label: hubLabel(d.target, l),
      km: approxKm(d.km, l),
      value: d.km,
      share: max > 0 ? d.km / max : 0,
    })),
    note: `${NOTE[l]}, ${formatDate(w.distancesAsOf, l)}`,
  };
}
