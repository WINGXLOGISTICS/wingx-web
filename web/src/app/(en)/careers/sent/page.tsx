import { CareersSentPage, careersSentMeta } from '@/components/pages/CareersPages';

export const metadata = careersSentMeta('en');

export default function CareersSent() {
  return <CareersSentPage locale="en" />;
}
