import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { HtmlLang } from '@/components/i18n/HtmlLang';
import { RevealOnScroll } from '@/components/shared/RevealOnScroll';
import { ContactClicks } from '@/components/shared/ContactClicks';
import { ContactFloat } from '@/components/shared/ContactFloat';
import { contactChannels } from '@/lib/footer';
import { SourceCapture } from '@/components/shared/SourceCapture';
import type { Locale } from '@/lib/i18n/locales';
import { homeText } from '@/content/home';
import { privacyState } from '@/lib/privacy';
import { getPostTranslations, getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';

// Khung chung của mọi trang: đầu trang, chân trang, script đo lường (SPEC R14: mỗi ngôn ngữ
// có layout riêng gọi khung này, nên đổi cấu trúc một lần là cả hai ngôn ngữ đổi theo).
export async function SiteChrome({ locale, children }: { locale: Locale; children: ReactNode }) {
  const { settings, privacy, posts } = await getSiteData(locale);
  const translations = await getPostTranslations();
  const showPrivacy = privacyState(privacy, site.env) !== 'hidden';
  // Mục Blog chỉ hiện khi đã có bài ở ngôn ngữ này (SPEC R9, R14).
  const showBlog = posts.length > 0;
  return (
    <>
      <HtmlLang locale={locale} />
      <a className="skip" href="#main">
        {homeText[locale].chrome.skip}
      </a>
      <SiteHeader showBlog={showBlog} locale={locale} posts={translations} />
      <main id="main">{children}</main>
      <RevealOnScroll />
      <SourceCapture />
      <ContactClicks />
      <ContactFloat links={contactChannels(settings)} label={homeText[locale].chrome.float} />
      <SiteFooter
        settings={settings}
        showPrivacy={showPrivacy}
        showBlog={showBlog}
        locale={locale}
      />
    </>
  );
}
