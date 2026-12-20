import { QuoteSentPage, quoteSentMeta } from '@/components/pages/QuotePages';

export const metadata = quoteSentMeta('en');

export default function QuoteSent() {
  return <QuoteSentPage locale="en" />;
}
