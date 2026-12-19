import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { topicBySlug } from '@wingx/blog';
import { blog } from '@/content/blog';
import { pageNames, routes } from '@/content/home';
import { PostBody } from '@/components/blog/PostBody';
import { PostToc } from '@/components/blog/PostToc';
import { ReadTracker } from '@/components/blog/ReadTracker';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import { toCard } from '@/components/blog/cards';
import list from '@/components/blog/blog.module.css';
import styles from '@/components/blog/post.module.css';
import { postPath, readingMinutes, relatedPosts, topicPath } from '@/lib/blog';
import { dayLabel } from '@/lib/free-space';
import { tableOfContents } from '@/lib/post-body';
import { getPost, getSiteData } from '@/lib/sanity';
import { articleJsonLd, jsonLdScript, organizationJsonLd, pageMeta, postOgImage } from '@/lib/seo';
import { site } from '@/lib/site';

// SPEC R9: trang bài theo mẫu T2-v6 (docs/r9). Chỉ bài tiếng Anh đã Publish.
interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

// Neo "Sources" ở cuối mục lục, như mẫu.
const SOURCES_ID = 'sources';

export async function generateStaticParams() {
  const { posts } = await getSiteData();
  // Xuất tĩnh bắt buộc có ít nhất 1 trang. Chưa có bài: dựng 1 trang báo không tìm thấy (noindex).
  return (posts.length ? posts.map((p) => p.slug) : ['none']).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return pageMeta({
    title: post.title,
    description: post.description,
    path: postPath(post.slug),
    image: postOgImage(post.cover, post.title),
  });
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const { posts, settings } = await getSiteData();
  const topic = topicBySlug(post.topic);
  const toc = tableOfContents(post.body);
  const related = relatedPosts(posts, post).map((p) => toCard(p, false));
  const ghost = await readFile(path.join(process.cwd(), 'public/ghost-x.svg'), 'utf8');
  const tocItems = [
    ...toc.map(({ id, text }) => ({ id, text })),
    ...(post.sources.length ? [{ id: SOURCES_ID, text: blog.sources }] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(articleJsonLd(post, site.url)) }}
      />
      <ReadTracker slug={post.slug} />
      <BreadcrumbLd
        trail={[
          { name: pageNames.blog, path: routes.blog },
          ...(topic ? [{ name: topic.en, path: topicPath(topic.slug) }] : []),
          { name: post.title, path: postPath(post.slug) },
        ]}
      />
      {/* SPEC R11: Article trỏ về Organization này qua @id. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd(settings, site.url)) }}
      />
      <section className={`${list.hero} ${styles.hero}`}>
        <div
          aria-hidden="true"
          className={list.ghost}
          dangerouslySetInnerHTML={{ __html: ghost }}
        />
        <div className={`wrap ${list.heroText} ${styles.heroText}`}>
          <nav aria-label={blog.breadcrumb} className={`tag ${styles.crumbs}`}>
            <a href={routes.blog}>Blog</a>
            {topic && (
              <>
                <span aria-hidden="true">/</span>
                <a href={topicPath(topic.slug)}>{topic.en}</a>
              </>
            )}
          </nav>
          <h1 className={styles.h1}>{post.title}</h1>
          <p className={styles.dek}>{post.description}</p>
          <p className={`tag ${styles.meta}`}>
            <time dateTime={post.publishedAt}>{dayLabel(post.publishedAt)}</time> ·{' '}
            {blog.minRead(readingMinutes(post.text))} · {blog.byline}
          </p>
        </div>
      </section>

      <div className={`wrap ${styles.layout}`}>
        <div className={styles.tocCol}>
          {tocItems.length > 0 && <PostToc label={blog.contents} items={tocItems} />}
        </div>
        <article className={styles.article}>
          <PostBody body={post.body} headingIds={new Map(toc.map((t) => [t.key, t.id]))} />
          {post.sources.length > 0 && (
            <section className={styles.sources} aria-labelledby={SOURCES_ID}>
              <h2 id={SOURCES_ID}>{blog.sources}</h2>
              <ol>
                {post.sources.map((s, i) => (
                  <li key={i}>
                    {s.publisher},{' '}
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener">
                        “{s.title}”
                      </a>
                    ) : (
                      `“${s.title}”`
                    )}
                    {s.date ? `, ${dayLabel(s.date)}` : ''}.
                  </li>
                ))}
              </ol>
            </section>
          )}
        </article>
        <aside className={styles.ctaCol}>
          <div className={`${list.box} ${list.cta} ${styles.cta}`}>
            <h2 className={list.boxTitle}>{blog.cta.title}</h2>
            <p className="muted">{blog.cta.body}</p>
            <a className="btn" href={routes.quote}>
              {blog.cta.button}
            </a>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-posts">
          <div className="wrap">
            <h2 id="related-posts" className={styles.relatedTitle}>
              {blog.related}
            </h2>
            <div className={styles.relatedGrid}>
              {related.map((c) => (
                <article key={c.slug} className={styles.relatedCard}>
                  {c.cover && (
                    <a href={c.href} tabIndex={-1} aria-hidden="true">
                      <img src={c.cover.src} alt="" loading="lazy" decoding="async" />
                    </a>
                  )}
                  <p className={`tag ${list.topic}`}>{c.topic}</p>
                  <h3>
                    <a href={c.href}>{c.title}</a>
                  </h3>
                  <p className={`tag ${list.meta}`}>
                    <time dateTime={c.date}>{c.dateLabel}</time> · {c.readLabel}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
