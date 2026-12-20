import { JobPage, jobMeta, jobParams } from '@/components/pages/CareersPages';

type Props = { params: Promise<{ slug: string }> };

// Trang tĩnh: chỉ vị trí "Open" có trong Sanity lúc build (SPEC R15 mục 4).
export const dynamicParams = false;
export const generateStaticParams = jobParams;
export const generateMetadata = (props: Props) => jobMeta(props, 'en');

export default function Job(props: Props) {
  return <JobPage {...props} locale="en" />;
}
