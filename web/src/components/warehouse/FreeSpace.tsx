'use client';

import { useEffect, useState } from 'react';
import { landing } from '@/content/warehouse';
import { checkedLabel, freshArea } from '@/lib/free-space';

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
}: {
  area: number | null;
  asOf: string | null;
  label: string;
  note: string;
  classes: { fact: string; big: string; small: string };
}) {
  const shown = useFreshArea(area, asOf);
  if (shown == null || !asOf) return null;
  return (
    <div className={classes.fact}>
      <dt className="muted">{label}</dt>
      <dd className={`mono ${classes.big}`}>{shown.toLocaleString('en-US')} m²</dd>
      <dd className={`muted ${classes.small}`}>
        {checkedLabel(asOf)}, {note}
      </dd>
    </div>
  );
}

/** Đoạn đầu trang /warehouse/: chỉ nhắc diện tích khi mọi kho cùng số, cùng ngày, còn mới. */
export function FreeSpaceLead({
  count,
  area,
  asOf,
}: {
  count: number;
  area: number | null;
  asOf: string | null;
}) {
  const shown = useFreshArea(area, asOf);
  return (
    <p className="lead">
      {shown != null && asOf
        ? landing.hero.lead(count, shown, checkedLabel(asOf).replace('Checked', 'checked'))
        : landing.hero.lead(count)}
    </p>
  );
}
