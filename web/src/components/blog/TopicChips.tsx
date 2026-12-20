import { blogText } from '@/content/blog';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath } from '@/lib/i18n/routes';
import { topicPath, type TopicCount } from '@/lib/blog';
import styles from './blog.module.css';

interface Props {
  /** topicCounts(), cùng danh sách với cột Topics. */
  topics: TopicCount[];
  /** Slug chủ đề đang xem; không có ở /blog/. */
  current?: string | undefined;
  locale: Locale;
}

/**
 * Hàng nút chủ đề dưới ô tìm kiếm, chỉ hiện dưới 900 px (SPEC R16 mục 4). Link thường, chạy
 * được khi tắt JavaScript. Màn hình rộng ẩn hàng này vì đã có cột Topics.
 */
export function TopicChips({ topics, current, locale }: Props) {
  const blog = blogText[locale];
  const items = [
    { key: 'all', label: blog.allPosts, href: localizedPath('blog', locale), on: !current },
    ...topics.map((t) => ({
      key: t.slug,
      label: t[locale],
      href: topicPath(t.slug, locale),
      on: t.slug === current,
    })),
  ];
  return (
    <nav className={styles.chips} aria-label={blog.topics}>
      <ul>
        {items.map((i) => (
          <li key={i.key}>
            <a href={i.href} aria-current={i.on ? 'page' : undefined}>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
