/**
 * Tên kho trong ô chọn (máy tính giá, form báo giá): "Song Than 3 (Di An)".
 * Không ghi mã nội bộ. Khu vực ngắn lấy từ Sanity (trường locality). SPEC R8 Đợt 4, mục 7.
 */
export function warehouseLabel(w: { name: string; locality: string | null }): string {
  const loc = w.locality?.trim();
  return loc ? `${w.name} (${loc})` : w.name;
}
