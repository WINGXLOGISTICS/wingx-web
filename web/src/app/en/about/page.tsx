import { AboutPage, aboutMeta } from '@/components/pages/AboutPage';

export const metadata = aboutMeta('en');

export default function About() {
  return <AboutPage locale="en" />;
}
