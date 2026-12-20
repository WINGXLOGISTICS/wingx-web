/**
 * Tên kho trong ô chọn (máy tính giá, form báo giá): "Song Than 3 (Di An)".
 * Không ghi mã nội bộ. Khu vực ngắn lấy từ Sanity (trường locality). SPEC R8 Đợt 4, mục 7.
 */
export function warehouseLabel(w: { name: string; locality: string | null }): string {
  const loc = w.locality?.trim();
  return loc ? `${w.name} (${loc})` : w.name;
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
