import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOPICS, topicBySlug } from '@wingx/blog';
import { blogText } from '@/content/blog';
import { homeText } from '@/content/home';
import { BlogPage } from '@/components/blog/BlogPage';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import { blogRecommended, postsInTopic, sortPosts, topicCounts, topicPath } from '@/lib/blog';
import type { Locale } from '@/lib/i18n/locales';
import { counterpartPath, pagePath } from '@/lib/i18n/routes';
import { socialLinks } from '@/lib/footer';
import { getMostReadOrder } from '@/lib/most-read';
import { getPostTranslations, getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';

// SPEC R9 mẫu B2; R14: /blog/ và /vi/blog/ chỉ hiện bài của ngôn ngữ mình.

export const blogMeta = (locale: Locale): Metadata =>
  pageMeta({
    title: blogText[locale].metaTitle,
    description: blogText[locale].description,
    path: pagePath('blog', locale),
  });

/** Chưa có bài nào ở ngôn ngữ này thì chưa có trang. */
export async function BlogIndexPage({ locale }: { locale: Locale }) {
  const { posts: raw, settings } = await getSiteData(locale);
  const posts = sortPosts(raw);
  if (posts.length === 0) notFound();
  return (
    <>
      <BreadcrumbLd
        trail={[{ name: homeText[locale].pageNames.blog, path: pagePath('blog', locale) }]}
        locale={locale}
      />
      <BlogPage
        locale={locale}
        title={blogText[locale].title}
        posts={posts}
        topics={topicCounts(posts)}
        total={posts.length}
        recommended={blogRecommended(posts)}
        mostRead={await getMostReadOrder(posts, locale)}
        social={socialLinks(settings)}
      />
    </>
  );
}

export interface TopicProps {
  params: Promise<{ slug: string }>;
}

/** Chỉ dựng chủ đề đã có bài. Chưa có bài: 1 trang báo không tìm thấy (xuất tĩnh cần ít nhất 1). */
export async function topicParams(locale: Locale) {
  const { posts } = await getSiteData(locale);
  const slugs = topicCounts(posts).map((t) => t.slug);
  return (slugs.length ? slugs : [TOPICS[0].slug]).map((slug) => ({ slug }));
}

export async function topicMeta({ params }: TopicProps, locale: Locale): Promise<Metadata> {
  const topic = topicBySlug((await params).slug);
  if (!topic) return {};
  const name = topic[locale];
  return pageMeta({
    title: `${name} | Blog`,
    description: blogText[locale].topicDescription(name),
    path: topicPath(topic.slug, locale),
    // hreflang chỉ trỏ sang trang chủ đề có thật ở ngôn ngữ kia.
    counterpart: counterpartPath(topicPath(topic.slug, locale), {
      posts: await getPostTranslations(),
    }),
  });
}

export async function TopicPage({ params, locale }: TopicProps & { locale: Locale }) {
  const { slug } = await params;
  const topic = topicBySlug(slug);
  const { posts: raw, settings } = await getSiteData(locale);
  const all = sortPosts(raw);
  const posts = postsInTopic(all, slug);
  if (!topic || posts.length === 0) notFound();
  return (
    <>
      <BreadcrumbLd
        trail={[
          { name: homeText[locale].pageNames.blog, path: pagePath('blog', locale) },
          { name: topic[locale], path: topicPath(topic.slug, locale) },
        ]}
        locale={locale}
      />
      <BlogPage
        locale={locale}
        title={topic[locale]}
        posts={posts}
        topics={topicCounts(all)}
        current={slug}
        total={all.length}
        recommended={blogRecommended(all)}
        // Ngưỡng đủ dữ liệu tính trên mọi bài của ngôn ngữ, trang chủ đề dùng cùng thứ tự.
        mostRead={await getMostReadOrder(all, locale)}
        social={socialLinks(settings)}
      />
    </>
  );
}
