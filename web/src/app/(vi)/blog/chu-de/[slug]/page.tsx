import {
  TopicPage,
  topicMeta,
  topicParams,
  type TopicProps,
} from '@/components/pages/BlogListPages';

export const dynamicParams = false;
export const generateStaticParams = () => topicParams('vi');
export const generateMetadata = (props: TopicProps) => topicMeta(props, 'vi');

export default function TopicVi(props: TopicProps) {
  return <TopicPage {...props} locale="vi" />;
}
