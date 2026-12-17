# Website

How to put the components together into WingX Logistics pages. Every page is built from `wx-container` sections on the Alabaster ground, one hero, at most one dark band and the footer.

## Page skeleton

```html
<!doctype html>
<html lang="vi" data-theme="light">
<head>
  <link rel="stylesheet" href="tokens.css">
  <link rel="stylesheet" href="components/bundle.css">
</head>
<body>
  <section class="wx-hero wx-bg-hero">...</section>          <!-- Hero (NavBar + QuoteForm inside) -->
  <section class="wx-section"><div class="wx-container">...</div></section>
  <section class="wx-section" style="background: var(--wx-surface-tint)">...</section>
  <section class="wx-section wx-bg-dark" data-theme="dark">...</section>   <!-- one dark band max -->
  <footer class="wx-footer wx-bg-dark" data-theme="dark">...</footer>
  <div class="wx-dock">...</div>                              <!-- ContactDock -->
</body>
</html>
```

Rhythm: sections 96px apart (64 on mobile), SectionHeader 48px above content, alternate `wx-surface` and `wx-surface-tint` grounds. Never two gradient sections in a row; the gradient belongs to the hero and to quote or data sections.

## Home page

| # | Section | Components | Content |
| --- | --- | --- | --- |
| 1 | Hero | Hero, NavBar, QuoteForm | The promise (Biết giá kho trong 1 phút.), two buttons, three proof points, the quote form |
| 2 | Services | SectionHeader, ServiceBento | Kho mát và ngoại quan, xe ra cảng, hải quan, một người điều phối. Lead block: a real warehouse photo |
| 3 | How it works | SectionHeader, StepCards | Hải quan, Vận chuyển, Lưu kho, Giao hàng |
| 4 | Prices | SectionHeader, PriceLabel or Stats | Only sales-approved floors, with the month |
| 5 | Warehouses | SectionHeader, WarehouseCard × 3 | Real photos, free space with date |
| 6 | Proof | Testimonial on `wx-bg-calm`, or a PhotoOverlay | One real quote with name and role |
| 7 | FAQ | SectionHeader, FAQ | 5 to 8 real questions |
| 8 | Closing CTA | SectionHeader + one `wx-btn` on `wx-bg-calm` | Gửi 3 thông tin, nhận giá trong 1 phút. |
| 9 | Footer | Footer, ContactDock | |

## Other pages

- **Dịch vụ / service page** (Lưu kho, Vận chuyển, Hải quan): Hero with the service's promise and the QuoteForm with that tab selected; what is included (white cards with feature icons); prices (PriceLabel); limits (what WingX does not do, in plain words); FAQ; footer.
- **Kho bãi**: SectionHeader, a filter row of SegmentedTabs (Tất cả, Kho mát, Ngoại quan), WarehouseCard grid 3 columns (2 tablet, 1 mobile), a closing quote CTA.
- **Bảng giá**: PriceLabel per service, Stats band, a note that the coordinator confirms the final price, the QuoteForm.
- **Về WingX**: vision, the four values as plain cards, the team (real photos only), the ecosystem logos (Holdings, Studio, Trading), legal details.
- **Báo giá** (standalone quote page, for ads): no nav links, only logo and hotline; the QuoteForm centred on `wx-bg-hero`; three proof points under it.

## Responsive rules

| Width | Changes |
| --- | --- |
| ≥ 1024px | Full nav, hero in two columns (copy left, form right), bento 3 columns, steps 4 columns |
| 768 to 1023px | Nav collapses to the menu button, hero stacks (copy, then form), steps 2 columns, margins 40px |
| < 768px | Display headline 31px, buttons 48px tall, bento and warehouse cards 1 column, stats 2 columns, footer 2 columns, ContactDock becomes a bottom bar (pad the page bottom 72px), margins 20px |

Design the 390px screen first for the hero and the quote form: most SME owners arrive from Facebook and Zalo on a phone.

## Do and don't

| Do | Don't |
| --- | --- |
| One primary button per section | Two orange buttons side by side |
| Quote form on a solid white card | Form fields in glass or on the orange glow |
| Real warehouse photo in the section after the hero | Stock photos, people shaking hands, globes, planes WingX does not fly |
| Numbers with unit, source and date | "1000+ khách hàng hài lòng" without a source |
| Orange as light, lines and marks | Large orange blocks, orange text paragraphs |
| One glass card per screen | Glass on glass, glass with buttons (except the nav) |
| Text labels for Zalo and phone | Third-party logos as icons |

## Hand-off checklist

1. Every colour comes from a `--wx-*` token; no hex in page CSS.
2. Every number has its unit and is in `wx-num`; every code is in `wx-code`.
3. Every image has Vietnamese alt text; decorative ones have `alt=""`.
4. Tab through the page: every control shows the focus ring, the menu opens with the keyboard.
5. Check the 390px screen: no horizontal scroll, the dock does not cover the form button.
6. Remove every [bracket] placeholder or hide its block.
7. Lighthouse accessibility 95 or more.
