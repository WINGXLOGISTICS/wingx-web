import { BlogIndexPage, blogMeta } from '@/components/pages/BlogListPages';

export const metadata = blogMeta('en');

export default function BlogIndex() {
  return <BlogIndexPage locale="en" />;
}
