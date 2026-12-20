// Độ dài thanh của khối bars (SPEC R17 mục 1). Test: bars.test.ts.

export interface Segment {
  /** Vị trí bắt đầu, % chiều ngang khung. */
  start: number;
  /** Độ dài, %. */
  width: number;
}

const pct = (v: number, max: number) => (max > 0 ? (v / max) * 100 : 0);

/**
 * Mỗi dòng ra các đoạn thanh. single, grouped: mỗi số một thanh từ 0. stacked: các đoạn nối
 * nhau, thang theo tổng lớn nhất. range: một thanh từ số nhỏ tới số lớn. Thanh dài nhất là 100%.
 */
export function barLayout(kind: string, rows: number[][]): Segment[][] {
  if (kind === 'stacked') {
    const max = Math.max(0, ...rows.map((r) => r.reduce((a, b) => a + b, 0)));
    return rows.map((r) => {
      let at = 0;
      return r.map((v) => {
        const seg = { start: pct(at, max), width: pct(v, max) };
        at += v;
        return seg;
      });
    });
  }
  if (kind === 'range') {
    const max = Math.max(0, ...rows.map((r) => r[1] ?? 0));
    return rows.map(([lo = 0, hi = 0]) => [{ start: pct(lo, max), width: pct(hi - lo, max) }]);
  }
  const max = Math.max(0, ...rows.flat());
  return rows.map((r) => r.map((v) => ({ start: 0, width: pct(v, max) })));
}
