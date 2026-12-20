import { BlogIndexPage, blogMeta } from '@/components/pages/BlogListPages';

export const metadata = blogMeta('vi');

export default function BlogIndexVi() {
  return <BlogIndexPage locale="vi" />;
}
