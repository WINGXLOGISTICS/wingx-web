import { describe, expect, it } from 'vitest';
import { MAP, clampView, mapTransform, zoomBy } from './map-view';

describe('clampView', () => {
  it('giữ mức zoom trong khoảng 1 đến 4', () => {
    expect(clampView({ z: 0.2, cx: 250, cy: 200 }).z).toBe(1);
    expect(clampView({ z: 9, cx: 250, cy: 200 }).z).toBe(4);
  });

  it('không cho tâm nhìn chạy ra ngoài bản đồ', () => {
    // Zoom 2: nửa khung nhìn là 125 x 100, tâm phải nằm trong [125, 375] x [100, 300].
    expect(clampView({ z: 2, cx: 0, cy: 0 })).toEqual({ z: 2, cx: 125, cy: 100 });
    expect(clampView({ z: 2, cx: 999, cy: 999 })).toEqual({ z: 2, cx: 375, cy: 300 });
  });

  it('zoom 1 luôn về giữa bản đồ', () => {
    expect(clampView({ z: 1, cx: 10, cy: 390 })).toEqual({
      z: 1,
      cx: MAP.width / 2,
      cy: MAP.height / 2,
    });
  });
});

describe('mapTransform', () => {
  it('zoom 1 không dịch chuyển', () => {
    expect(mapTransform({ z: 1, cx: 250, cy: 200 })).toBe('translate(0%, 0%) scale(1)');
  });

  it('đưa điểm được chọn vào giữa khung', () => {
    // Giống công thức trong mockup: (0.5 - fx*z) * 100.
    expect(mapTransform({ z: 2, cx: 125, cy: 100 })).toBe('translate(0%, 0%) scale(2)');
    expect(mapTransform({ z: 2, cx: 375, cy: 300 })).toBe('translate(-100%, -100%) scale(2)');
  });
});

describe('zoomBy', () => {
  it('nhân mức zoom và giữ tâm', () => {
    expect(zoomBy({ z: 1, cx: 250, cy: 200 }, 1.6)).toEqual({ z: 1.6, cx: 250, cy: 200 });
  });

  it('thu nhỏ quá mức thì về toàn bản đồ', () => {
    expect(zoomBy({ z: 1.2, cx: 300, cy: 300 }, 1 / 1.6)).toEqual({ z: 1, cx: 250, cy: 200 });
  });
});
