import { QuotePage, quoteMeta } from '@/components/pages/QuotePages';

export const metadata = quoteMeta('en');

export default function Quote() {
  return <QuotePage locale="en" />;
}
