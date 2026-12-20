import { QuotePage, quoteMeta } from '@/components/pages/QuotePages';

export const metadata = quoteMeta('vi');

export default function QuoteVi() {
  return <QuotePage locale="vi" />;
}
