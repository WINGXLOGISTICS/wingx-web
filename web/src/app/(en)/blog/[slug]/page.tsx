import { PostPage, postMeta, postParams, type PostProps } from '@/components/pages/BlogPostPage';

export const dynamicParams = false;
export const generateStaticParams = () => postParams('en');
export const generateMetadata = (props: PostProps) => postMeta(props, 'en');

export default function Post(props: PostProps) {
  return <PostPage {...props} locale="en" />;
}
