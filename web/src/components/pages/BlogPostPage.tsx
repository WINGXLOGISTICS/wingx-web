import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { topicBySlug } from '@wingx/blog';
import { blogText } from '@/content/blog';
import { homeText } from '@/content/home';
import { PostBody } from '@/components/blog/PostBody';
import { PostToc } from '@/components/blog/PostToc';
import { ReadTracker } from '@/components/blog/ReadTracker';
import { ShareButtons } from '@/components/blog/ShareButtons';
import { FollowBox } from '@/components/blog/FollowBox';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import { toCard } from '@/components/blog/cards';
import list from '@/components/blog/blog.module.css';
import styles from '@/components/blog/post.module.css';
import {
  adjacentPosts,
  postPath,
  readingMinutes,
  relatedPosts,
  seriesOf,
  topicPath,
} from '@/lib/blog';
import { withCompanyLinks } from '@/lib/company-links';
import { socialLinks } from '@/lib/footer';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath, pagePath } from '@/lib/i18n/routes';
import { tableOfContents } from '@/lib/post-body';
import { getPost, getPostTranslations, getSiteData } from '@/lib/sanity';
import { articleJsonLd, jsonLdScript, organizationJsonLd, pageMeta, postOgImage } from '@/lib/seo';
import { site } from '@/lib/site';

// SPEC R9: trang bài theo mẫu T2-v6 (docs/r9); R14: dùng chung cho /blog/<slug>/ và /vi/blog/<slug>/.
export interface PostProps {
  params: Promise<{ slug: string }>;
}

// Neo "Sources" ở cuối mục lục, như mẫu.
const SOURCES_ID = 'sources';
// Thân bài (tới hết Nguồn) cho thanh tiến độ đọc (SPEC R16 mục 9).
const BODY_ID = 'post-body';

export async function postParams(locale: Locale) {
  const { posts } = await getSiteData(locale);
  // Xuất tĩnh bắt buộc có ít nhất 1 trang. Chưa có bài: dựng 1 trang báo không tìm thấy (noindex).
  return (posts.length ? posts.map((p) => p.slug) : ['none']).map((slug) => ({ slug }));
}

export async function postMeta({ params }: PostProps, locale: Locale): Promise<Metadata> {
  const post = await getPost((await params).slug, locale);
  if (!post) return {};
  // hreflang chỉ khi bài có bản dịch thật (ô "Bản dịch" trong Studio).
  const other = (await getPostTranslations())[`${locale}:${post.slug}`];
  return pageMeta({
    title: post.title,
    description: post.description,
    path: postPath(post.slug, locale),
    image: postOgImage(post.cover, post.title),
    counterpart: other ? postPath(other, locale === 'en' ? 'vi' : 'en') : null,
  });
}

export async function PostPage({ params, locale }: PostProps & { locale: Locale }) {
  const post = await getPost((await params).slug, locale);
  if (!post) notFound();
  const { posts, settings } = await getSiteData(locale);
  const social = socialLinks(settings);
  const blog = blogText[locale];
  const blogHome = localizedPath('blog', locale);
  const topic = topicBySlug(post.topic);
  const toc = tableOfContents(post.body);
  const related = relatedPosts(posts, post).map((p) => toCard(p, false, locale));
  const { prev, next } = adjacentPosts(posts, post.slug);
  const series = seriesOf(posts, post);
  const updated = post.updatedAt && post.updatedAt !== post.publishedAt ? post.updatedAt : null;
  const ghost = await readFile(path.join(process.cwd(), 'public/ghost-x.svg'), 'utf8');
  const share = {
    url: site.url.replace(/\/+$/, '') + postPath(post.slug, locale),
    title: post.title,
    description: post.description,
    // Khung xem trước khi chia sẻ hiện đúng ảnh og:image của bài (Nhi duyệt 20/12/2026).
    image: postOgImage(post.cover, post.title).url,
    slug: post.slug,
    locale,
  };
  const tocItems = [
    ...toc.map(({ id, text }) => ({ id, text })),
    ...(post.sources.length ? [{ id: SOURCES_ID, text: blog.sources }] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(articleJsonLd(post, site.url, locale)) }}
      />
      <ReadTracker slug={post.slug} bodyId={BODY_ID} endId={SOURCES_ID} />
      <BreadcrumbLd
        trail={[
          { name: homeText[locale].pageNames.blog, path: pagePath('blog', locale) },
          ...(topic ? [{ name: topic[locale], path: topicPath(topic.slug, locale) }] : []),
          { name: post.title, path: postPath(post.slug, locale) },
        ]}
        locale={locale}
      />
      {/* SPEC R11: Article trỏ về Organization này qua @id. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(organizationJsonLd(settings, site.url, locale, site.officeHours)),
        }}
      />
      <section className={`${list.hero} ${styles.hero}`}>
        <div
          aria-hidden="true"
          className={list.ghost}
          dangerouslySetInnerHTML={{ __html: ghost }}
        />
        <div className={`wrap ${list.heroText} ${styles.heroText}`}>
          <nav aria-label={blog.breadcrumb} className={`tag ${styles.crumbs}`}>
            <a href={blogHome}>Blog</a>
            {topic && (
              <>
                <span aria-hidden="true">/</span>
                <a href={topicPath(topic.slug, locale)}>{topic[locale]}</a>
              </>
            )}
          </nav>
          <h1 className={styles.h1}>{post.title}</h1>
          <p className={styles.dek}>{post.description}</p>
          <p className={`tag ${styles.meta}`}>
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time> ·{' '}
            {blog.minRead(readingMinutes(post.text))} · {blog.byline}
            {updated && (
              <>
                {' · '}
                <time dateTime={updated}>{blog.updated(formatDate(updated, locale))}</time>
              </>
            )}
          </p>
          <ShareButtons {...share} place="top" />
          {series && (
            <nav className={styles.series} aria-labelledby="post-series">
              <p id="post-series">
                {blog.part(series.index + 1, series.parts.length)} · {series.series[locale]}
              </p>
              <ol>
                {series.parts.map((p) => (
                  <li key={p.slug}>
                    {p.slug === post.slug ? (
                      <span aria-current="page">{p.title}</span>
                    ) : (
                      <a href={postPath(p.slug, locale)}>{p.title}</a>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </div>
      </section>

      <div className={`wrap ${styles.layout}`}>
        <div className={styles.tocCol}>
          {tocItems.length > 0 && <PostToc label={blog.contents} items={tocItems} />}
        </div>
        <article className={styles.article} id={BODY_ID}>
          <PostBody
            body={withCompanyLinks(post.body, social)}
            headingIds={new Map(toc.map((t) => [t.key, t.id]))}
            locale={locale}
          />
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
                    {s.date ? `, ${formatDate(s.date, locale)}` : ''}.
                  </li>
                ))}
              </ol>
            </section>
          )}
          <ShareButtons {...share} place="bottom" />
          {(prev || next) && (
            <nav className={styles.adjacent} aria-label={blog.adjacent.label}>
              {prev && (
                <a href={postPath(prev.slug, locale)} rel="prev">
                  <span className="tag">{blog.adjacent.prev}</span>
                  {prev.title}
                </a>
              )}
              {next && (
                <a href={postPath(next.slug, locale)} rel="next" className={styles.next}>
                  <span className="tag">{blog.adjacent.next}</span>
                  {next.title}
                </a>
              )}
            </nav>
          )}
        </article>
        <aside className={styles.ctaCol}>
          <div className={`${list.box} ${list.cta} ${styles.cta}`}>
            <h2 className={list.boxTitle}>{blog.cta.title}</h2>
            <p className="muted">{blog.cta.body}</p>
            <a className="btn" href={localizedPath('quote', locale)}>
              {blog.cta.button}
            </a>
          </div>
          <FollowBox links={social} locale={locale} />
        </aside>
      </div>

      {related.length > 0 && (
        // data-auto-list: bài khác đổi không tính là bài này đổi (scripts/indexnow.mjs, SPEC R25).
        <section className={styles.related} aria-labelledby="related-posts" data-auto-list>
          <div className="wrap">
            <h2 id="related-posts" className={styles.relatedTitle}>
              {blog.related}
            </h2>
            <div className={styles.relatedGrid}>
              {related.map((c) => (
                <article key={c.slug} className={styles.relatedCard}>
                  {c.cover && (
                    <a className="zoom" href={c.href} tabIndex={-1} aria-hidden="true">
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
