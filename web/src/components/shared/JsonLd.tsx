import { breadcrumbJsonLd, jsonLdScript, type Crumb } from '@/lib/seo';
import { site } from '@/lib/site';
import type { Locale } from '@/lib/i18n/locales';

/** Một khối <script type="application/ld+json">. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }} />
  );
}

/** BreadcrumbList của trang (SPEC R13): các bậc sau Home. */
export function BreadcrumbLd({ trail, locale = 'en' }: { trail: Crumb[]; locale?: Locale }) {
  return <JsonLd data={breadcrumbJsonLd(trail, site.url, locale)} />;
}
