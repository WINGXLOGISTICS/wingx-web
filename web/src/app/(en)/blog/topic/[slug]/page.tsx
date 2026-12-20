import {
  TopicPage,
  topicMeta,
  topicParams,
  type TopicProps,
} from '@/components/pages/BlogListPages';

export const dynamicParams = false;
export const generateStaticParams = () => topicParams('en');
export const generateMetadata = (props: TopicProps) => topicMeta(props, 'en');

export default function Topic(props: TopicProps) {
  return <TopicPage {...props} locale="en" />;
}
