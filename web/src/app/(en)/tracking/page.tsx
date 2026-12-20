import { TrackingPage, trackingMeta } from '@/components/pages/TrackingPage';

export const metadata = trackingMeta('en');

export default function Tracking() {
  return <TrackingPage locale="en" />;
}
