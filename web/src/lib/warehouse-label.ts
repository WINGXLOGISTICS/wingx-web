/**
 * Tên kho trong ô chọn (máy tính giá, form báo giá): "Song Than 3 Warehouse (Di An)".
 * Không ghi mã nội bộ. Khu vực ngắn lấy từ Sanity (trường locality). SPEC R8 Đợt 4, mục 7.
 * Không truyền ngôn ngữ: giữ tên như dữ liệu (chỗ cũ chưa đổi).
 */
export function warehouseLabel(
  w: { name: string; locality: string | null },
  l?: 'en' | 'vi',
): string {
  const name = l ? warehouseName(w.name, l) : w.name;
  const loc = w.locality?.trim();
  return loc ? `${name} (${loc})` : name;
}

/**
 * Tên kho để hiện (SPEC R18 mục 17): "Kho An Sương" / "An Suong Warehouse".
 * Sanity chỉ giữ địa danh; tên cũ đã có chữ kho thì giữ nguyên, không lặp.
 */
export function warehouseName(name: string, l: 'en' | 'vi'): string {
  if (l === 'vi') return khoName(name);
  const n = String(name).trim();
  return /\bwarehouse$/i.test(n) ? n : `${n} Warehouse`;
}

/**
 * Tên kho có chữ "Kho" đứng trước, cho tiêu đề tiếng Việt: "Kho Sóng Thần 3".
 * Tên đã bắt đầu bằng "Kho" (ví dụ "Kho hàng nguy hiểm") thì giữ nguyên, không lặp chữ.
 * `lower`: chữ "kho" viết thường, để đặt giữa câu ("Ảnh kho Sóng Thần 3").
 */
export function khoName(name: string, lower = false): string {
  const n = String(name).trim();
  const full = /^kho\s/i.test(n) ? n.replace(/^kho/i, 'Kho') : `Kho ${n}`;
  return lower ? full.replace(/^Kho/, 'kho') : full;
}
