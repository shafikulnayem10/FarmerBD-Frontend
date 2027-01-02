# Lighthouse measurements

Issue: #60.

The plan asked for the first measurement on 30 December and the second on 4 January. Both were made on **2 January 2027**: "before" ahead of any change for this issue, "after" when the changes were done.

## Result

| Page | Performance before | After | Largest content before | After | Size before | After |
| --- | --- | --- | --- | --- | --- | --- |
| Home `/` | 99 | **100** | 1.8 s | 1.8 s | 763 KB | 570 KB |
| Marketplace `/marketplace` | 93 | **99** | 3.2 s | 2.0 s | 757 KB | 565 KB |
| Product `/products/{id}` | 91 | **97** | 3.5 s | 2.5 s | 789 KB | 531 KB |
| Login `/login` | 100 | 100 | 1.2 s | 1.1 s | 521 KB | 394 KB |
| Transporter home `/transporter` | 84 | **87** | 4.5 s | 4.1 s | 779 KB | 538 KB |

"Largest content" is the time until the biggest item on the screen is visible. Lighthouse calls it LCP, and 2.5 s or less is good. Transporter home is still slower than that. Its three "after" runs were between 3.6 s and 4.2 s.

## All values before

Middle value of three runs. Scores are out of 100.

| Page | Performance | Accessibility | Best practices | SEO | First content | Largest content | Blocking time | Layout shift | Size |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home `/` | 99 | 100 | 100 | 100 | 1.2 s | 1.8 s | 3 ms | 0.001 | 763 KB |
| Marketplace `/marketplace` | 93 | 100 | 100 | 100 | 1.2 s | 3.2 s | 3 ms | 0.002 | 757 KB |
| Product `/products/{id}` | 91 | 100 | 100 | 91 | 1.4 s | 3.5 s | 7 ms | 0.014 | 789 KB |
| Login `/login` | 100 | 100 | 100 | 100 | 1.2 s | 1.2 s | 4 ms | 0.001 | 521 KB |
| Transporter home `/transporter` | 84 | 100 | 100 | 100 | 1.2 s | 4.5 s | 32 ms | 0.016 | 779 KB |

## All values after

| Page | Performance | Accessibility | Best practices | SEO | First content | Largest content | Blocking time | Layout shift | Size |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home `/` | 100 | 100 | 100 | 100 | 1.1 s | 1.8 s | 6 ms | 0.000 | 570 KB |
| Marketplace `/marketplace` | 99 | 100 | 100 | 100 | 1.1 s | 2.0 s | 8 ms | 0.002 | 565 KB |
| Product `/products/{id}` | 97 | 100 | 100 | 91 | 1.2 s | 2.5 s | 16 ms | 0.000 | 531 KB |
| Login `/login` | 100 | 100 | 100 | 100 | 1.1 s | 1.1 s | 6 ms | 0.000 | 394 KB |
| Transporter home `/transporter` | 87 | 100 | 100 | 100 | 1.1 s | 4.1 s | 45 ms | 0.001 | 538 KB |

The full reports are in `docs/lighthouse/before` and `docs/lighthouse/after`. Download a file and open it in a browser.

## What was changed

| Change | Effect |
| --- | --- |
| `globals.css` loads only the HeroUI colors and base rules. The styles of HeroUI components were loaded but never used | Styles: 52 KB to 16 KB on every page |
| The font comes from `next/font`. English pages load a tiny font for the ৳ sign and the "বাং" button, and not the big Bangla files | Fonts on English pages: 128 to 264 KB before, 35 to 43 KB after |
| The first four product photos in the marketplace load at once | They no longer wait for the page to be ready |

The charts on transporter home were also tried with a delay until the user scrolls near them. It made no difference, because the first chart is already on the screen, so this was not kept.

The look was compared in 96 pictures: 24 pages, phone and desktop, English and Bangla, light and dark. With the old font all 96 were identical. The new font files only draw the edges of letters slightly differently. No page changed its size.

**For developers:** `next/font` downloads the font during a build, so a build needs internet. If you use a HeroUI component later, load its styles in `globals.css` first, for example `@import "@heroui/styles/components/button.css" layer(components);`.

## How it was measured

- Lighthouse 13.9.1, Microsoft Edge 159 without a window, mobile settings with Lighthouse's simulated slow phone network.
- Production build (`next build`, `next start`) on one Windows computer. Pages were measured one at a time. One warm-up run for each page was not counted.
- **Sample data from a local test server**, because the deployed backend had no products on that day. The product photos are one public sample photo. Transporter home was measured after login. Both measurements used the same data.
- The test server answers at once. The real backend is slower, and its free host sleeps when idle. Use these numbers to compare before and after, not as the speed real users get.
- Farmer, buyer account and admin pages were not measured.

## Items in the issue

| Item | State |
| --- | --- |
| `next/image` | Used for all photos |
| `next/dynamic` | Used for the charts on the admin, farmer, purchases and transporter pages |
| Pagination | Used in the lists |
| Debounced search | Used in the marketplace, farmer products, admin users and admin products |
| Caching | Categories in the marketplace are cached for one hour |
| Metadata | Title and description in the main layout, own ones for products |
| `next/font` | Used since this issue |

The product page gets 91 for SEO because Lighthouse did not find the description. It is not missing: Next.js sends it later in the page for normal browsers and at the top for known link preview tools.

## What can still be improved

Transporter home loads 120 KB of chart code and shows nothing before the profile has arrived. Bars made with plain CSS would avoid the chart code.
