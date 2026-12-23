// Chữ trang blog (SPEC R9, mẫu B2; R14). Bài viết và chủ đề nằm trong Sanity và @wingx/blog.
import type { Locale } from '../lib/i18n/locales';

export const blog = {
  eyebrow: 'WingX blog',
  // Nhi duyệt 18/12/2026.
  title: 'Real numbers and hands-on tips on warehousing and transport.',
  // Tiêu đề trang trên Google, mỗi ngôn ngữ một tên (SPEC R20 mục 4).
  metaTitle: 'Logistics blog: warehousing and transport',
  description:
    'Real numbers and hands-on tips on warehousing and transport in Ho Chi Minh City and Dong Nai, from the WingX Logistics team.',
  search: {
    label: 'Search posts',
    placeholder: 'Search posts, e.g. container storage fees',
    empty: 'No posts match your search.',
    clear: 'Clear search',
  },
  minRead: (n: number) => `${n} min read`,
  topics: 'Topics',
  allPosts: 'All posts',
  recommended: 'Recommended',
  // SPEC R16 mục 1, 2, 8.
  sort: { label: 'Sort posts', newest: 'Newest', mostRead: 'Most read' },
  more: 'Load more',
  follow: {
    title: 'Follow WingX Logistics',
    body: 'Get new posts and market updates on LinkedIn and Facebook.',
  },
  // SPEC R16 mục 5; câu mời, icon và popup xem trước (Nhi duyệt 20/12/2026).
  share: {
    title: 'Share this article',
    top: 'Share this article (top)',
    on: (network: string) => `Share on ${network}`,
    copy: 'Copy link',
    copyTitle: 'Copy the article link',
    copied: 'Link copied',
    zaloCopied: 'Link copied. Paste it into Zalo.',
    preview: 'Here is how the article will look when shared.',
    link: 'Article link',
    close: 'Close',
  },
  // SPEC R16 mục 6, 7, 10.
  updated: (date: string) => `Updated ${date}`,
  part: (n: number, total: number) => `Part ${n} of ${total}`,
  adjacent: { label: 'Previous and next post', prev: 'Previous post', next: 'Next post' },
  cta: {
    title: 'Need a warehouse or truck for your next shipment?',
    body: 'Tell WingX your cargo type, volume and delivery point.',
    button: 'Get a quote',
  },
  // Trang bài (mẫu T2-v6).
  breadcrumb: 'Breadcrumb',
  contents: 'Contents',
  sources: 'Sources',
  related: 'Related posts',
  byline: 'WingX Logistics',
  topicDescription: (topic: string) =>
    `WingX blog posts on ${topic.toLowerCase()}: real numbers and hands-on tips on warehousing and transport.`,
};

const vi: typeof blog = {
  eyebrow: 'Blog WingX',
  title: 'Số liệu thật và kinh nghiệm thực tế về kho bãi, vận tải.',
  metaTitle: 'Blog logistics: kho bãi, vận tải, hải quan',
  description:
    'Số liệu thật và kinh nghiệm thực tế về kho bãi, vận tải tại TP.HCM và Đồng Nai, do đội WingX Logistics chia sẻ.',
  search: {
    label: 'Tìm bài viết',
    placeholder: 'Tìm bài, ví dụ phí lưu container',
    empty: 'Không có bài nào khớp với từ khóa.',
    clear: 'Xóa từ khóa',
  },
  minRead: (n: number) => `${n} phút đọc`,
  topics: 'Chủ đề',
  allPosts: 'Tất cả bài',
  recommended: 'Nên đọc',
  sort: { label: 'Sắp xếp bài', newest: 'Mới nhất', mostRead: 'Đọc nhiều' },
  more: 'Xem thêm',
  follow: {
    title: 'Theo dõi WingX Logistics',
    body: 'Nhận bài mới và tin thị trường trên LinkedIn và Facebook.',
  },
  share: {
    title: 'Chia sẻ bài viết này',
    top: 'Chia sẻ bài viết này (đầu bài)',
    on: (network: string) => `Chia sẻ lên ${network}`,
    copy: 'Sao chép link',
    copyTitle: 'Sao chép link bài viết',
    copied: 'Đã sao chép link',
    zaloCopied: 'Đã sao chép link. Dán vào Zalo để gửi.',
    preview: 'Bài viết sẽ hiện như sau khi được chia sẻ.',
    link: 'Link bài viết',
    close: 'Đóng',
  },
  updated: (date: string) => `Cập nhật ${date}`,
  part: (n: number, total: number) => `Phần ${n}/${total}`,
  adjacent: { label: 'Bài trước và bài tiếp theo', prev: 'Bài trước', next: 'Bài tiếp theo' },
  cta: {
    title: 'Cần kho hoặc xe cho lô hàng sắp tới?',
    body: 'Cho WingX biết loại hàng, khối lượng và nơi giao.',
    button: 'Nhận báo giá',
  },
  breadcrumb: 'Đường dẫn',
  contents: 'Nội dung',
  sources: 'Nguồn',
  related: 'Bài cùng chủ đề',
  byline: 'WingX Logistics',
  topicDescription: (topic: string) =>
    // Tên chủ đề giữ nguyên chữ hoa (có "WingX"), đặt trong ngoặc kép.
    `Bài viết chủ đề “${topic}” trên blog WingX Logistics: số liệu thật và kinh nghiệm thực tế về kho bãi, vận tải.`,
};

export const blogText: Record<Locale, typeof blog> = { en: blog, vi };

/** Tên chủ đề theo ngôn ngữ (@wingx/blog lưu cả hai). */
export const topicName = (t: { en: string; vi: string }, l: Locale) => t[l];
