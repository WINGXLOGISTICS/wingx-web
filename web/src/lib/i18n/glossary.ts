// Bảng thuật ngữ viết tắt cho bản tiếng Việt (SPEC R14 mục 8). Dùng chung cho web và post:check.
// Lần đầu xuất hiện trên mỗi trang hoặc bài: viết đủ như cột phải. Từ lần sau: chỉ viết tắt.
// Gặp thuật ngữ mới thì thêm vào đây trước khi dùng.

export const GLOSSARY: Readonly<Record<string, string>> = {
  FCL: 'FCL (Full Container Load, hàng nguyên container)',
  LCL: 'LCL (Less than Container Load, hàng lẻ ghép container)',
  FTL: 'FTL (Full Truckload, thuê nguyên xe)',
  LTL: 'LTL (Less than Truckload, hàng lẻ ghép xe)',
  DEM: 'DEM (Demurrage, phí lưu container tại bãi cảng)',
  DET: 'DET (Detention, phí lưu giữ container ngoài cảng)',
  CFS: 'CFS (Container Freight Station, kho gom và tách hàng lẻ)',
  ICD: 'ICD (Inland Container Depot, cảng cạn)',
  '3PL': '3PL (Third-Party Logistics, dịch vụ logistics thuê ngoài)',
  'C/O': 'C/O (Certificate of Origin, giấy chứng nhận xuất xứ)',
  'B/L': 'B/L (Bill of Lading, vận đơn đường biển)',
  HS: 'mã HS (Harmonized System, mã phân loại hàng hóa)',
  VAT: 'VAT (Value Added Tax, thuế giá trị gia tăng)',
  MSDS: 'MSDS (Material Safety Data Sheet, phiếu an toàn hóa chất)',
  PCCC: 'PCCC (phòng cháy chữa cháy)',
  KCN: 'KCN (khu công nghiệp)',
  B2B: 'B2B (Business to Business, doanh nghiệp với doanh nghiệp)',
  CRM: 'CRM (Customer Relationship Management, hệ thống quản lý khách hàng)',
  KPI: 'KPI (Key Performance Indicator, chỉ số đo hiệu quả công việc)',
  SEO: 'SEO (Search Engine Optimization, tối ưu hóa công cụ tìm kiếm)',
  DC: 'DC (Distribution Center, kho phân phối)',
  FFM: 'FFM (Fulfillment, xử lý đơn hàng)',
  DG: 'DG (Dangerous Goods, hàng nguy hiểm)',
  OMS: 'OMS (Order Management System, hệ thống quản lý đơn hàng)',
  WMS: 'WMS (Warehouse Management System, hệ thống quản lý kho)',
  TMS: 'TMS (Transportation Management System, hệ thống quản lý vận tải)',
  IBC: 'IBC (Intermediate Bulk Container, bồn nhựa có khung thép)',
  SPCT: 'SPCT (Saigon Premier Container Terminal, cảng container trung tâm Sài Gòn)',
};

/** Tên tiếng Anh đầy đủ của từ viết tắt (phần trước dấu phẩy trong ngoặc), null nếu không có. */
export function glossaryEnglish(term: string): string | null {
  const m = /^[^(]*\(([^,()]+),/.exec(GLOSSARY[term] ?? '');
  return m ? m[1]!.trim() : null;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/** Vị trí đầu tiên của từ viết tắt đứng riêng (không nằm trong từ khác), -1 nếu không có. */
function firstIndex(text: string, term: string): number {
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${escape(term)}(?![\\p{L}\\p{N}])`, 'u');
  return text.search(re);
}

/** Nghĩa tiếng Việt của từ viết tắt (phần sau dấu phẩy trong ngoặc), null nếu không có. */
function glossaryVietnamese(term: string): string | null {
  const m = /,\s*([^()]+)\)$/.exec(GLOSSARY[term] ?? '');
  return m ? m[1]!.trim() : null;
}

/**
 * Dạng ngắn "Viết tắt – nghĩa tiếng Việt" cho danh sách gạch đầu dòng (ngoại lệ SPEC R14 mục 8,
 * Nhi duyệt 20/12/2026). Chỉ dùng ở chỗ ghi trong SHORT_FIRST_USE.
 */
export function shortForm(term: string): string {
  const vi = glossaryVietnamese(term);
  if (!vi) throw new Error(`Không có nghĩa tiếng Việt cho ${term} trong bảng thuật ngữ`);
  return `${term} – ${vi}`;
}

/**
 * Ngoại lệ R14 mục 8 (Nhi chốt 20/12/2026): chữ ngắn trong thẻ hoặc danh sách được viết
 * "Viết tắt – nghĩa tiếng Việt" ở lần đầu. Chỉ những chỗ có tên ở đây; thêm chỗ mới phải được Nhi duyệt.
 */
export const SHORT_FIRST_USE: Readonly<Record<string, readonly string[]>> = {
  // Trang chủ, khối "WingX khác biệt thế nào", thẻ "Công nghệ" (SPEC R18 mục 15).
  'home.different.technology': [
    'OMS – quản lý đơn hàng',
    'WMS – quản lý kho',
    'TMS – quản lý vận tải',
  ],
  // Trang Vận tải, đầu trang: danh sách 4 dịch vụ (SPEC R18 mục 26).
  'transport.hero': ['FCL', 'LCL', 'FTL', 'LTL'].map(shortForm),
};

/**
 * Các từ viết tắt mà lần đầu xuất hiện trong `text` chưa viết đủ như bảng. `short`: các dòng
 * "Viết tắt – nghĩa" của một chỗ trong SHORT_FIRST_USE, được tính là viết đủ.
 */
export function firstUseIssues(text: string, short: readonly string[] = []): string[] {
  return Object.entries(GLOSSARY).flatMap(([term, full]) => {
    const first = firstIndex(text, term);
    if (first === -1) return [];
    const forms = [full, ...short.filter((s) => s.startsWith(`${term} – `))];
    const ok = forms.some((f) => {
      const at = text.indexOf(f);
      return at !== -1 && at + f.indexOf(term) === first;
    });
    return ok ? [] : [term];
  });
}

/**
 * Dòng viết đủ các từ viết tắt có trong chữ lấy từ dữ liệu (nhãn dịch vụ kho, ô "Hệ thống"),
 * đặt ngay trước chữ đó trên trang tiếng Việt. Không có từ nào cần viết đủ thì null.
 */
export function glossaryNote(texts: string[]): string | null {
  const terms = firstUseIssues(texts.join('\n'));
  return terms.length ? `${terms.map((t) => GLOSSARY[t]).join('; ')}.` : null;
}
