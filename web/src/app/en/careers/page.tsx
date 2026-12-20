import { CareersPage, careersMeta } from '@/components/pages/CareersPages';

export const metadata = careersMeta('en');

export default function Careers() {
  return <CareersPage locale="en" />;
}
