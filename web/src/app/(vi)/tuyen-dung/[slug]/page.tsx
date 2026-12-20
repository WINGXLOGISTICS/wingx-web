import { JobPage, jobMeta, jobParams } from '@/components/pages/CareersPages';

type Props = { params: Promise<{ slug: string }> };

// Trang tĩnh: chỉ vị trí "Open" có trong Sanity lúc build, cùng slug với bản tiếng Anh (SPEC R15 mục 10).
export const dynamicParams = false;
export const generateStaticParams = jobParams;
export const generateMetadata = (props: Props) => jobMeta(props, 'vi');

export default function JobVi(props: Props) {
  return <JobPage {...props} locale="vi" />;
}
