import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pageNames, routes } from '@/content/home';
import { privacy } from '@/content/privacy';
import styles from '@/components/privacy/privacy.module.css';
import { footerLines } from '@/lib/footer';
import { dayLabel } from '@/lib/free-space';
import { privacyState, splitEmail } from '@/lib/privacy';
import { getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';
import { BreadcrumbLd } from '@/components/shared/JsonLd';

// SPEC R8 Đợt 3, mục 3. Web thật chỉ có trang khi tài liệu trong Sanity đã có ngày duyệt.
export async function generateMetadata(): Promise<Metadata> {
  const { privacy: doc } = await getSiteData();
  const state = privacyState(doc, site.env);
  return {
    ...pageMeta({ title: privacy.title, description: privacy.description, path: routes.privacy }),
    ...(state === 'draft' ? { robots: { index: false, follow: false } } : {}),
  };
}

function Paragraphs({ text }: { text: string }) {
  return text.split(/\n\s*\n/).map((para) => (
    <p key={para}>
      {splitEmail(para).map((part, i) =>
        typeof part === 'string' ? (
          part
        ) : (
          <a key={i} href={`mailto:${part.email}`}>
            {part.email}
          </a>
        ),
      )}
    </p>
  ));
}

export default async function PrivacyPage() {
  const { privacy: doc, settings } = await getSiteData();
  const state = privacyState(doc, site.env);
  if (state === 'hidden' || !doc?.updatedAt) notFound();
  const company = footerLines(settings);
  const email = settings?.email || site.email;

  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.privacy, path: routes.privacy }]} />
      <article className={`wrap ${styles.page}`}>
        {state === 'draft' && (
          <p className={styles.draft} role="note">
            {privacy.draft}
          </p>
        )}
        <h1 className={styles.h1}>{privacy.title}</h1>
        <p className="muted">{privacy.updated(dayLabel(doc.updatedAt))}</p>

        {doc.sections.map((s) => (
          <section key={s.heading} className={styles.section}>
            <h2 className={styles.h2}>{s.heading}</h2>
            <Paragraphs text={s.body} />
          </section>
        ))}

        <section className={styles.section}>
          <h2 className={styles.h2}>{privacy.who}</h2>
          {company.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p>
            {privacy.contact}: <a href={`mailto:${email}`}>{email}</a>
          </p>
        </section>
      </article>
    </>
  );
}
