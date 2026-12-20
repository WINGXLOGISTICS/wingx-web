import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOPICS, topicBySlug } from '@wingx/blog';
import { blog } from '@/content/blog';
import { BlogPage } from '@/components/blog/BlogPage';
import { blogRecommended, postsInTopic, sortPosts, topicCounts, topicPath } from '@/lib/blog';
import { getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import { pageNames, routes } from '@/content/home';

// SPEC R9: trang chủ đề, mẫu B2 lọc theo chủ đề. Chỉ dựng chủ đề đã có bài.
interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const { posts } = await getSiteData();
  const slugs = topicCounts(posts).map((t) => t.slug);
  // Xuất tĩnh bắt buộc có ít nhất 1 trang. Chưa có bài: dựng 1 trang báo không tìm thấy (noindex).
  return (slugs.length ? slugs : [TOPICS[0].slug]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = topicBySlug((await params).slug);
  if (!topic) return {};
  return pageMeta({
    title: `${topic.en} | Blog`,
    description: blog.topicDescription(topic.en),
    path: topicPath(topic.slug),
  });
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const topic = topicBySlug(slug);
  const all = sortPosts((await getSiteData()).posts);
  const posts = postsInTopic(all, slug);
  if (!topic || posts.length === 0) notFound();
  return (
    <>
      <BreadcrumbLd
        trail={[
          { name: pageNames.blog, path: routes.blog },
          { name: topic.en, path: topicPath(topic.slug) },
        ]}
      />
      <BlogPage
        title={topic.en}
        posts={posts}
        topics={topicCounts(all)}
        current={slug}
        total={all.length}
        recommended={blogRecommended(all)}
      />
    </>
  );
}
