import { TransportPage, transportMeta } from '@/components/pages/TransportPage';

export const metadata = transportMeta('en');

export default function Transport() {
  return <TransportPage locale="en" />;
}
