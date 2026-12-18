// Chữ trang blog (SPEC R9, mẫu B2). Bài viết và chủ đề nằm trong Sanity và @wingx/blog.

export const blog = {
  eyebrow: 'WingX blog',
  // Nhi duyệt 18/12/2026.
  title: 'Real numbers and hands-on tips on warehousing and transport.',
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
