import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PIN_XY } from './map-view';
import { routeD, withRoutes } from './map-routes';

const art = readFileSync(path.join(__dirname, '../../public/home-map.svg'), 'utf8');

// Vị trí ghim trong gói hand-off (trước SPEC R18 mục 16), để kiểm tra cách vẽ tuyến khớp hình gốc.
const HANDOFF_PINS = [
  { x: 140, y: 245 },
  { x: 168, y: 300 },
  { x: 215, y: 338 },
  { x: 243, y: 200 },
  { x: 268, y: 178 },
  { x: 402, y: 262 },
];

describe('tuyến từ cảng tới ghim', () => {
  it('vẽ đường cong giống hình hand-off', () => {
    const port = { x: 300, y: 280 };
    expect(routeD(port, { x: 140, y: 245 })).toBe('M300 280 Q230 218 140 245');
    expect(routeD(port, { x: 402, y: 262 })).toBe('M300 280 Q356 300 402 262');
  });

  it('với vị trí ghim cũ thì hình không đổi', () => {
    expect(withRoutes(art, HANDOFF_PINS)).toBe(art);
  });

  it('tuyến đi tới đúng vị trí ghim mới, mỗi ghim một tuyến', () => {
    const svg = withRoutes(art, Object.values(PIN_XY));
    const ends = [...svg.matchAll(/<path class="rt" d="[^"]* (\d+) (\d+)"/g)].map((m) => ({
      x: Number(m[1]),
      y: Number(m[2]),
    }));
    expect(ends).toEqual(Object.values(PIN_XY));
    expect(svg.match(/<circle class="mv"/g)).toHaveLength(2 * ends.length);
    expect(svg).toContain('<circle class="pulse" cx="300" cy="280"');
  });

  it('hình hand-off đổi cấu trúc thì báo lỗi lúc build', () => {
    expect(() => withRoutes('<svg></svg>', HANDOFF_PINS)).toThrow();
  });
});

// SPEC R18 mục 16: Bình Chánh ở KCN Lê Minh Xuân 3, Sóng Thần 3 ở KCN VSIP 2 (Tân Uyên).
describe('vị trí ghim', () => {
  it('Bình Chánh (BC) ở phía tây nam, tây đường An Sương – Hiệp Phước', () => {
    const { 'warehouse-as': AS, 'warehouse-hp': HP, 'warehouse-dg': BC } = PIN_XY;
    expect(BC.y).toBeGreaterThan(AS.y);
    expect(BC.x).toBeLessThan(HP.x);
    // Điểm trên đường AS–HP cùng độ cao với BC.
    const lineX = AS.x + ((BC.y - AS.y) / (HP.y - AS.y)) * (HP.x - AS.x);
    expect(BC.x).toBeLessThan(lineX);
  });

  it('Sóng Thần 3 ở phía bắc – đông bắc Sóng Thần 1, xa hơn vị trí cũ', () => {
    const { 'warehouse-st1': ST1, 'warehouse-st3': ST3 } = PIN_XY;
    expect(ST3.y).toBeLessThan(178);
    expect(ST3.x).toBeGreaterThan(ST1.x);
    // Hướng bắc – đông bắc: lệch đông ít hơn lệch bắc.
    expect(ST3.x - ST1.x).toBeLessThan(ST1.y - ST3.y);
  });

  it('các ghim không chồng lên nhau', () => {
    const pins = Object.values(PIN_XY);
    for (const [i, a] of pins.entries())
      for (const b of pins.slice(i + 1))
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(30);
  });
});
