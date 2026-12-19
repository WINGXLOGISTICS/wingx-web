import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { blog } from '@/content/blog';
import { pageNames, routes } from '@/content/home';
import { BlogPage } from '@/components/blog/BlogPage';
import { blogRecommended, sortPosts, topicCounts } from '@/lib/blog';
import { getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';
import { BreadcrumbLd } from '@/components/shared/JsonLd';

// SPEC R9, mẫu B2. Chưa có bài tiếng Anh nào thì chưa có trang.
export const metadata: Metadata = pageMeta({
  title: 'Blog',
  description: blog.description,
  path: routes.blog,
});

export default async function BlogIndex() {
  const posts = sortPosts((await getSiteData()).posts);
  if (posts.length === 0) notFound();
  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.blog, path: routes.blog }]} />
      <BlogPage
        title={blog.title}
        posts={posts}
        topics={topicCounts(posts)}
        total={posts.length}
        recommended={blogRecommended(posts)}
      />
    </>
  );
}
