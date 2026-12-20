import { QuoteErrorPage, quoteErrorMeta } from '@/components/pages/QuotePages';

export const metadata = quoteErrorMeta('en');

export default function QuoteError() {
  return <QuoteErrorPage locale="en" />;
}
