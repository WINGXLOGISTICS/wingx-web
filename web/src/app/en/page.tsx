import { HomePage, homeMeta } from '@/components/pages/HomePage';

export const metadata = homeMeta('en');

export default function Home() {
  return <HomePage locale="en" />;
}
