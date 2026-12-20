import { describe, expect, it } from 'vitest';
import { barLayout } from './bars';

// SPEC R17 mục 1: độ dài thanh tính từ số, thanh dài nhất là 100%.

describe('barLayout', () => {
  it('single: theo số lớn nhất; tất cả bằng 0 thì thanh 0', () => {
    expect(barLayout('single', [[50], [100], [0]])).toEqual([
      [{ start: 0, width: 50 }],
      [{ start: 0, width: 100 }],
      [{ start: 0, width: 0 }],
    ]);
    expect(barLayout('single', [[0], [0]])).toEqual([
      [{ start: 0, width: 0 }],
      [{ start: 0, width: 0 }],
    ]);
  });

  it('grouped: mỗi nhóm một thanh, chung thang', () => {
    expect(
      barLayout('grouped', [
        [20, 40],
        [10, 5],
      ]),
    ).toEqual([
      [
        { start: 0, width: 50 },
        { start: 0, width: 100 },
      ],
      [
        { start: 0, width: 25 },
        { start: 0, width: 12.5 },
      ],
    ]);
  });

  it('stacked: các đoạn nối nhau, tổng lớn nhất là 100%', () => {
    expect(
      barLayout('stacked', [
        [60, 30, 10],
        [25, 25, 0],
      ]),
    ).toEqual([
      [
        { start: 0, width: 60 },
        { start: 60, width: 30 },
        { start: 90, width: 10 },
      ],
      [
        { start: 0, width: 25 },
        { start: 25, width: 25 },
        { start: 50, width: 0 },
      ],
    ]);
  });

  it('range: từ số nhỏ tới số lớn trên thang 0 tới số lớn nhất', () => {
    const [a, b] = barLayout('range', [
      [3, 4.5],
      [2, 6],
    ]);
    expect(a).toEqual([{ start: 50, width: 25 }]);
    expect(b![0]!.start).toBeCloseTo(100 / 3);
    expect(b![0]!.width).toBeCloseTo((100 * 4) / 6);
  });

  it('kiểu lạ thì như single', () => {
    expect(barLayout('pie', [[1], [2]])).toEqual([
      [{ start: 0, width: 50 }],
      [{ start: 0, width: 100 }],
    ]);
  });
});
