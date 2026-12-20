// Chủ đề (pillar) và sườn bài của blog (SPEC R9). Một chỗ duy nhất: Studio dùng cho ô chọn,
// web dùng cho đường dẫn /blog/topic/[slug]/ và nhãn. Tên tiếng Việt lưu cho Round tiếng Việt.

export const TOPICS = [
  { slug: 'market-news', en: 'Market news', vi: 'Tin thị trường' },
  { slug: 'our-warehouses', en: 'Our warehouses', vi: 'Kho của WingX' },
  { slug: 'why-wingx', en: 'Why WingX', vi: 'Vì sao chọn WingX' },
  { slug: 'glossary', en: 'Glossary', vi: 'Thuật ngữ' },
  { slug: 'by-industry', en: 'By industry', vi: 'Theo ngành hàng' },
  { slug: 'costs-and-tips', en: 'Costs and tips', vi: 'Chi phí và mẹo' },
] as const;

export type TopicSlug = (typeof TOPICS)[number]['slug'];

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
