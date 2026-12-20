'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import { checkedLabel, freshArea } from '@/lib/free-space';
import { formatNumber } from '@/lib/i18n/format';
import { warehouseLead, type LeadInput } from '@/lib/page-lead';

/**
 * Giờ trên trình duyệt khách, sau khi trang đã hiện. Lúc dựng trang (và lần vẽ đầu) là null:
 * khi đó coi số liệu còn mới, như bản HTML tĩnh; sau đó ẩn nếu đã quá 60 ngày.
 */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  return now;
}

/** Diện tích còn hiện được không, theo giờ hiện tại (null = chưa biết giờ: cứ hiện). */
export function useFreshArea(area: number | null, asOf: string | null): number | null {
  const now = useNow();
  if (area == null || !asOf) return null;
  return now ? freshArea(area, asOf, now) : area;
}

/** Ô "Space available" ở Key facts trang kho (SPEC R8 Đợt 3, mục 2). */
export function FreeSpaceFact({
  area,
  asOf,
  label,
  note,
  classes,
  style,
  locale = 'en',
}: {
  locale?: Locale;
  area: number | null;
  asOf: string | null;
  label: string;
  note: string;
  classes: { fact: string; big: string; small: string };
  /** Biến CSS của ô (icon utility, SPEC R18 mục 19). */
  style?: CSSProperties;
}) {
  const shown = useFreshArea(area, asOf);
  if (shown == null || !asOf) return null;
  return (
    <div className={classes.fact} style={style}>
      <dt className="muted">{label}</dt>
      <dd className={classes.big}>{formatNumber(shown, locale)} m²</dd>
      <dd className={`muted ${classes.small}`}>
        {checkedLabel(asOf, locale)}, {note}
      </dd>
    </div>
  );
}

/** Đoạn đầu trang /warehouse/: chỉ nhắc diện tích khi mọi kho cùng số, cùng ngày, còn mới. */
export function FreeSpaceLead({
  count,
  area,
  asOf,
  priceFrom = null,
  locale = 'en',
}: {
  locale?: Locale;
  count: number;
  area: number | null;
  asOf: string | null;
  priceFrom?: number | null;
}) {
  const shown = useFreshArea(area, asOf);
  const { landing } = warehouseText[locale];
  return (
    <p className="lead">
      {shown != null && asOf
        ? landing.hero.lead(count, priceFrom, shown)
        : landing.hero.lead(count, priceFrom)}
    </p>
  );
}

/** Câu có số ngay dưới tên kho (SPEC R13 mục 4). Diện tích quá cũ thì ẩn, như ô Key facts. */
export function WarehouseLeadLine({
  input,
  className,
  locale = 'en',
}: {
  input: LeadInput;
  className?: string;
  locale?: Locale;
}) {
  const now = useNow();
  // Lần vẽ đầu chưa có giờ trình duyệt: coi số liệu còn mới, như bản HTML tĩnh.
  const at = now ?? new Date(`${input.asOf ?? '2000-01-01'}T12:00:00+07:00`);
  const text = warehouseLead(input, at, locale);
  return text ? <p className={className}>{text}</p> : null;
}
