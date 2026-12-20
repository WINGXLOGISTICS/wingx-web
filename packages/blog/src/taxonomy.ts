// Chủ đề (pillar) và sườn bài của blog (SPEC R9). Một chỗ duy nhất: Studio dùng cho ô chọn,
// web dùng cho đường dẫn /blog/topic/[slug]/ và nhãn. Thứ tự ở đây là thứ tự cột Topics (SPEC R16 mục 3).

export const TOPICS = [
  { slug: 'market-news', en: 'Market news', vi: 'Tin thị trường' },
  { slug: 'e-commerce', en: 'E-commerce', vi: 'Thương mại điện tử' },
  { slug: 'customs-and-regulations', en: 'Customs and regulations', vi: 'Hải quan và quy định' },
  { slug: 'warehousing', en: 'Warehousing', vi: 'Kho bãi' },
  { slug: 'costs-and-tips', en: 'Costs and tips', vi: 'Chi phí và mẹo' },
  { slug: 'by-industry', en: 'By industry', vi: 'Theo ngành hàng' },
  { slug: 'our-warehouses', en: 'Our warehouses', vi: 'Kho của WingX' },
  { slug: 'why-wingx', en: 'Why WingX', vi: 'Vì sao chọn WingX' },
  { slug: 'glossary', en: 'Glossary', vi: 'Thuật ngữ' },
] as const;

export type TopicSlug = (typeof TOPICS)[number]['slug'];

/** Loạt bài (SPEC R16 mục 10). Thêm loạt mới là thêm một dòng ở đây. */
export const SERIES = [
  { slug: 'customs-rules-2027', en: 'Customs rules 2027', vi: 'Quy định hải quan 2027' },
] as const;

export type SeriesSlug = (typeof SERIES)[number]['slug'];

/** 5 sườn bài (Claude Doc "WingX Blog: 5 sườn bài viết", Nhi chốt 18/12/2026). Chỉ dùng nội bộ. */
export const OUTLINES = [
  { value: 'news', title: '1. Tin nhanh (kim tự tháp ngược)' },
  { value: 'story', title: '2. Câu chuyện mở đầu (công thức WSJ)' },
  { value: 'explainer', title: '3. Giải thích (hỏi gì đáp nấy)' },
  { value: 'data', title: '4. Bài số liệu (một con số dẫn dắt)' },
  { value: 'howto', title: '5. Hướng dẫn (vấn đề, các bước, việc cần làm)' },
] as const;

export const LANGUAGES = [
  { value: 'en', title: 'English' },
  { value: 'vi', title: 'Tiếng Việt' },
] as const;

export const DESCRIPTION_MAX = 160;
export const SOURCES_MIN = 3;
export const SOURCES_MAX = 5;
export const RECOMMENDED_MAX = 3;

export const topicBySlug = (slug: string) => TOPICS.find((t) => t.slug === slug) ?? null;

export const seriesBySlug = (slug: string) => SERIES.find((s) => s.slug === slug) ?? null;
