/** Khung nhìn của bản đồ kho trên Home. Toạ độ theo viewBox 500 x 400 của hình SVG. */
export const MAP = { width: 500, height: 400, minZoom: 1, maxZoom: 4 } as const;

/**
 * Vị trí ghim trên hình /home-map.svg theo _id của kho trong Sanity, dùng chung cho bản Anh và
 * bản Việt. Khóa theo _id, không theo mã kho, vì mã kho có thể đổi (Bình Chánh DG → BC, 20/12/2026).
 * Tuyến từ cảng vẽ lại theo các điểm này lúc build (map-routes.ts), nên toạ độ không để ở Sanity.
 * Kho có trong Sanity mà không có ở đây thì không có ghim.
 * SPEC R18 mục 16: Bình Chánh ở KCN Lê Minh Xuân 3, Sóng Thần 3 ở KCN VSIP 2 (Tân Uyên).
 */
export const PIN_XY = {
  'warehouse-as': { x: 140, y: 245 },
  'warehouse-dg': { x: 105, y: 290 },
  'warehouse-hp': { x: 215, y: 338 },
  'warehouse-st1': { x: 243, y: 200 },
  'warehouse-st3': { x: 260, y: 156 },
  'warehouse-ld': { x: 402, y: 262 },
} as const satisfies Record<string, { x: number; y: number }>;

export interface MapView {
  z: number;
  cx: number;
  cy: number;
}

export const FULL_VIEW: MapView = { z: 1, cx: MAP.width / 2, cy: MAP.height / 2 };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const round = (v: number) => Math.round(v * 1000) / 1000;

export function clampView({ z, cx, cy }: MapView): MapView {
  const nz = clamp(z, MAP.minZoom, MAP.maxZoom);
  const hx = MAP.width / 2 / nz;
  const hy = MAP.height / 2 / nz;
  return {
    z: round(nz),
    cx: round(clamp(cx, hx, MAP.width - hx)),
    cy: round(clamp(cy, hy, MAP.height - hy)),
  };
}

export function zoomBy(view: MapView, factor: number): MapView {
  return clampView({ ...view, z: view.z * factor });
}

/** CSS transform cho lớp bản đồ, gốc ở góc trên trái. */
export function mapTransform({ z, cx, cy }: MapView): string {
  const tx = round((0.5 - (cx / MAP.width) * z) * 100) || 0;
  const ty = round((0.5 - (cy / MAP.height) * z) * 100) || 0;
  return `translate(${tx}%, ${ty}%) scale(${z})`;
}
