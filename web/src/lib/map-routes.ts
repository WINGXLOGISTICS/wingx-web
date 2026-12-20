// Tuyến từ cảng Cát Lái tới từng ghim trên hình /home-map.svg (SPEC R18 mục 16).
// Hình hand-off vẽ sẵn tuyến tới vị trí ghim cũ; lúc build vẽ lại theo PIN_XY để ghim và tuyến
// luôn khớp mà không sửa file hand-off. Test: map-routes.test.ts.

export interface Point {
  x: number;
  y: number;
}

/** Độ cong của tuyến: điểm điều khiển lệch khỏi trung điểm 0,28 lần độ dài, như hình hand-off. */
const BEND = 0.28;

/** Đường cong bậc hai từ cảng tới ghim, cùng cách vẽ với hình hand-off. */
export function routeD(from: Point, to: Point): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const cx = Math.round((from.x + to.x) / 2 - BEND * dy);
  const cy = Math.round((from.y + to.y) / 2 + BEND * dx);
  return `M${from.x} ${from.y} Q${cx} ${cy} ${to.x} ${to.y}`;
}

const PORT = /<circle class="pulse" cx="([\d.]+)" cy="([\d.]+)"/;
// Khối tuyến trong hình: các path.rt rồi các circle.mv, ngay trước ô cảng (circle.pulse).
const ROUTES = /<path class="rt"[\s\S]*?(?=<circle class="pulse")/;
const PATH_TAIL = /<path class="rt" d="[^"]*"([^>]*)\/>/;
const DOT_HEAD = /<circle class="mv"([^>]*)>/;

/** Thay các tuyến trong hình bằng tuyến từ cảng tới từng điểm, theo thứ tự điểm. */
export function withRoutes(svg: string, pins: readonly Point[]): string {
  const port = svg.match(PORT);
  const block = svg.match(ROUTES)?.[0];
  const tail = block?.match(PATH_TAIL)?.[1];
  const dot = block?.match(DOT_HEAD)?.[1];
  if (!port || !block || tail === undefined || dot === undefined) {
    throw new Error('home-map.svg: không thấy cảng hoặc tuyến (gói hand-off đổi cấu trúc?)');
  }
  const from = { x: Number(port[1]), y: Number(port[2]) };
  const ds = pins.map((p) => routeD(from, p));
  const paths = ds.map((d) => `<path class="rt" d="${d}"${tail}/>`);
  // Mỗi tuyến hai chấm chạy, lệch nhau nửa vòng; tuyến sau chậm hơn một chút.
  const dots = ds.flatMap((d, i) =>
    [0.3 * i, 1.6 + 0.3 * i].map(
      (begin) =>
        `<circle class="mv"${dot}><animateMotion dur="${(3.2 + 0.35 * i).toFixed(2)}s" begin="${begin.toFixed(1)}s" repeatCount="indefinite" path="${d}"/></circle>`,
    ),
  );
  return svg.replace(block, [...paths, ...dots].join(''));
}
