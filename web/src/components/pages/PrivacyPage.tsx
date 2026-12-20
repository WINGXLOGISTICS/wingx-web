import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { homeText } from '@/content/home';
import { privacyText } from '@/content/privacy';
import styles from '@/components/privacy/privacy.module.css';
import { footerLines } from '@/lib/footer';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/routes';
import { privacyState, splitEmail } from '@/lib/privacy';
import { getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';
import { BreadcrumbLd } from '@/components/shared/JsonLd';

// SPEC R8 Đợt 3, mục 3; R14: /privacy/ và /vi/chinh-sach-bao-mat/.
// Web thật chỉ có trang khi tài liệu trong Sanity đã có ngày duyệt.
export async function privacyMeta(locale: Locale): Promise<Metadata> {
  const { privacy: doc } = await getSiteData(locale);
  const state = privacyState(doc, site.env);
  const text = privacyText[locale];
  return {
    ...pageMeta({
      title: text.title,
      description: text.description,
      path: pagePath('privacy', locale),
    }),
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

export async function PrivacyPage({ locale }: { locale: Locale }) {
  const { privacy: doc, settings } = await getSiteData(locale);
  const state = privacyState(doc, site.env);
  if (state === 'hidden' || !doc?.updatedAt) notFound();
  const text = privacyText[locale];
  const company = footerLines(settings, locale);
  const email = settings?.email || site.email;

  return (
    <>
      <BreadcrumbLd
        trail={[{ name: homeText[locale].pageNames.privacy, path: pagePath('privacy', locale) }]}
        locale={locale}
      />
      <article className={`wrap ${styles.page}`}>
        {state === 'draft' && (
          <p className={styles.draft} role="note">
            {text.draft}
          </p>
        )}
        <h1 className={styles.h1}>{text.title}</h1>
        <p className="muted">{text.updated(formatDate(doc.updatedAt, locale))}</p>

        {doc.sections.map((s) => (
          <section key={s.heading} className={styles.section}>
            <h2 className={styles.h2}>{s.heading}</h2>
            <Paragraphs text={s.body} />
          </section>
        ))}

        <section className={styles.section}>
          <h2 className={styles.h2}>{text.who}</h2>
          {company.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p>
            {text.contact}: <a href={`mailto:${email}`}>{email}</a>
          </p>
        </section>
      </article>
    </>
  );
}
