// 11 bài mẫu thêm cho test danh sách blog (SPEC R16 mục 1, 2): đủ 12 bài tiếng Anh để thử
// "Load more posts", tìm kiếm ra bài thứ 12 và nút "Most read". Chỉ dùng khi WINGX_FIXTURE=home.
// Ngày đăng đều trước bài mẫu chính (18/12/2026), nên bài mẫu chính vẫn mới nhất.

const TITLES = [
  'Fixture post 02: reading a warehouse lease',
  'Fixture post 03: pallet sizes in Vietnam',
  'Fixture post 04: booking trucks before Tet',
  'Fixture post 05: bonded warehouse basics',
  'Fixture post 06: cold chain checklist',
  'Fixture post 07: insurance for stored goods',
  'Fixture post 08: cross-dock or store',
  'Fixture post 09: loading bay etiquette',
  'Fixture post 10: inventory counts that work',
  'Fixture post 11: choosing a 3PL partner',
  'Fixture post 12: zebra crossing pallets',
];

const pad = (n: number) => String(n).padStart(2, '0');

export const extraPosts = TITLES.map((title, i) => {
  const n = i + 2;
  const slug = `fixture-post-${pad(n)}`;
  return {
    title,
    slug,
    description: `Fixture post number ${n}, used only by the blog list tests.`,
    // 17/12/2026 lùi dần về trước: bài 02 mới nhất trong nhóm này.
    publishedAt: `2026-12-${pad(18 - n + 1)}`,
    topic: n % 2 === 0 ? 'costs-and-tips' : 'market-news',
    language: 'en',
    translation: null,
    cover: null,
    text: 'fixture '.repeat(200).trim(),
    recommended: [],
    // Bài 03 và 05: loạt bài 2 phần; bài 03 có ngày cập nhật (SPEC R16 mục 7, 10).
    ...(n === 3 || n === 5
      ? { series: 'customs-rules-2027', seriesPart: n === 3 ? 1 : 2 }
      : { series: null, seriesPart: null }),
    updatedAt: n === 3 ? '2026-12-19' : null,
    body: [
      {
        _type: 'block',
        _key: 'b1',
        style: 'normal',
        markDefs: [],
        children: [{ _type: 'span', _key: 's1', text: `Body of fixture post ${n}.`, marks: [] }],
      },
    ],
    sources: [
      { title: 'Sample source one', publisher: 'Sample publisher' },
      { title: 'Sample source two', publisher: 'Sample publisher' },
      { title: 'Sample source three', publisher: 'Sample publisher' },
    ],
  };
});

/**
 * Lượt xem giả cho "Most read" (dạng trả về của Umami metrics type=path). Đọc nhiều nhất là
 * bài 07, rồi 03, 11, 05, bài mẫu chính; đủ ngưỡng 100 lượt và 5 bài.
 */
export const fixtureViews = [
  { x: '/blog/fixture-post-07/', y: 90 },
  { x: '/blog/fixture-post-03/', y: 60 },
  { x: '/blog/fixture-post-11/', y: 40 },
  { x: '/blog/fixture-post-05/', y: 30 },
  { x: '/blog/sample-post-for-tests/', y: 20 },
];
