import { CareersErrorPage, careersErrorMeta } from '@/components/pages/CareersPages';

export const metadata = careersErrorMeta('en');

export default function CareersError() {
  return <CareersErrorPage locale="en" />;
}
