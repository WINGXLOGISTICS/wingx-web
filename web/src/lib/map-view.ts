/** Khung nhìn của bản đồ kho trên Home. Toạ độ theo viewBox 500 x 400 của hình SVG. */
export const MAP = { width: 500, height: 400, minZoom: 1, maxZoom: 4 } as const;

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
