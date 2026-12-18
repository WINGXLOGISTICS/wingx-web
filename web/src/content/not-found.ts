import { routes } from './home';

/** Chữ trang 404. SPEC R8 Đợt 4, mục 2. */
export const notFoundPage = {
  title: "We can't find that page.",
  lead: 'The link may be old or mistyped. These pages are a good place to start.',
  links: [
    { label: 'Home', href: '/', primary: false },
    { label: 'View warehouses', href: routes.warehouse, primary: false },
    { label: 'Get a quote', href: routes.quote, primary: true },
  ],
};
