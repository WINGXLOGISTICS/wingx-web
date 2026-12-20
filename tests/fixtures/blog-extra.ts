// 11 bài mẫu thêm cho test danh sách blog (bài 02 có thêm khối số liệu của SPEC R17) (SPEC R16 mục 1, 2): đủ 12 bài tiếng Anh để thử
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

const tail = { caption: 'Sample caption', credit: 'Sample publisher' };

/**
 * Bài 02 có một hình ảnh rồi đủ khối số liệu dạng chữ (SPEC R17), để test đánh số hình liên tục.
 * Số chỉ để test, không phải số thật.
 */
const dataBlocks = [
  {
    _type: 'figure',
    _key: 'f1',
    image: { url: '/og.png', width: 1200, height: 630 },
    alt: 'Sample figure image',
    caption: 'Sample figure',
    credit: 'WingX',
  },
  {
    _type: 'stats',
    _key: 'd1',
    title: 'Sample stats title',
    subtitle: 'Sample subtitle',
    items: [
      {
        _key: 'i0',
        label: 'Sample project',
        value: 'about VND 128,873 billion (about USD 4.99 billion)',
        note: 'Sample note under the number.',
        date: 'Approved 29 Apr 2026',
      },
      { _key: 'i1', label: 'Sample occupancy', value: '99.1%' },
    ],
    ...tail,
    caption: 'Figure 9: Sample stats caption',
  },
  {
    _type: 'checklist',
    _key: 'd2',
    title: 'Sample checklist title',
    items: ['Book warehouse space', 'Confirm trucks', 'Share the packing list'],
    ...tail,
  },
  {
    _type: 'timeline',
    _key: 'd3',
    title: 'Sample timeline title',
    items: [
      { _key: 'i0', when: '2027-03-01', text: 'Sample rule takes effect' },
      { _key: 'i1', when: 'Before Tet', text: 'Sample step before the holiday' },
    ],
    ...tail,
  },
  {
    _type: 'table',
    _key: 'd4',
    head: ['', 'Bonded warehouse', 'Container freight station with a long name'],
    rows: [
      { _key: 'r0', cells: ['Holds', 'Duty-suspended goods for a long time', 'Loose cargo'] },
      { _key: 'r1', cells: ['Time limit', 'Up to a sample number of days', 'Sample days'] },
    ],
    ...tail,
  },
  {
    _type: 'bars',
    _key: 'd5',
    title: 'Sample single bars',
    unit: 'VND per m² per month',
    kind: 'single',
    rows: [
      { _key: 'r0', label: 'Sample city A', values: [150000], texts: ['VND 150,000'] },
      { _key: 'r1', label: 'Sample city B', values: [75000], texts: ['VND 75,000'] },
      { _key: 'r2', label: 'Sample city C', values: [0], texts: ['None'] },
    ],
    ...tail,
  },
  {
    _type: 'bars',
    _key: 'd6',
    title: 'Sample stacked bars',
    unit: '% of declarations',
    kind: 'stacked',
    series: ['Green', 'Yellow', 'Red'],
    rows: [
      { _key: 'r0', label: 'Sample year 1', values: [60, 30, 10], texts: ['60%', '30%', '10%'] },
      { _key: 'r1', label: 'Sample year 2', values: [50, 30, 20], texts: ['50%', '30%', '20%'] },
    ],
    ...tail,
  },
  {
    _type: 'bars',
    _key: 'd7',
    title: 'Sample range bars',
    unit: 'USD per m² per month',
    kind: 'range',
    rows: [
      { _key: 'r0', label: 'Sample area A', values: [3, 4.5], texts: ['USD 3 to 4.5'] },
      { _key: 'r1', label: 'Sample area B', values: [2, 6], texts: ['USD 2 to 6'] },
    ],
    ...tail,
  },
  {
    _type: 'card',
    _key: 'd8',
    image: { url: '/og.png', width: 1200, height: 630 },
    alt: 'Sample card photo',
    imageCredit: 'Sample photographer',
    title: 'Sample card title',
    rows: [
      { _key: 'r0', label: 'Best for', text: 'Sample full loads' },
      { _key: 'r1', label: 'Book', text: 'Sample days ahead' },
    ],
    ...tail,
  },
];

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
      ...(n === 2 ? dataBlocks : []),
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
  { x: '/en/blog/fixture-post-07/', y: 90 },
  { x: '/en/blog/fixture-post-03/', y: 60 },
  { x: '/en/blog/fixture-post-11/', y: 40 },
  { x: '/en/blog/fixture-post-05/', y: 30 },
  { x: '/en/blog/sample-post-for-tests/', y: 20 },
];
