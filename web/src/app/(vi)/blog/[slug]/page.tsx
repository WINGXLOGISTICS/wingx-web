import { PostPage, postMeta, postParams, type PostProps } from '@/components/pages/BlogPostPage';

export const dynamicParams = false;
export const generateStaticParams = () => postParams('vi');
export const generateMetadata = (props: PostProps) => postMeta(props, 'vi');

export default function PostVi(props: PostProps) {
  return <PostPage {...props} locale="vi" />;
}
