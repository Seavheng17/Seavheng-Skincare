# Sbek · ស្បែក

> Care starts with understanding.

A bilingual skincare website for Cambodia, opening in Khmer with English as the second language: find products, build a morning and evening routine and try a demonstration checkout.

**This is a demonstration.** No order is sent and no payment is taken. Delivery rates are made up.

## Catalogue

39 real products from 8 brands. Skincare (32): Beauty of Joseon, COSRX, SKIN1004, Anua and Round Lab (South Korea); The Ordinary (Canada). Makeup (7): PHKA and BARE (Cambodia). Listed without affiliation. Every product has a real photo:

- 10 COSRX photos supplied by the shop owner.
- 24 from the owner's LurnLurn Beauty sample project, including all PHKA and BARE photos. Those came from brand and retailer websites and are **not** openly licensed, so get permission before launch.
- 5 from Unsplash. That licence covers the photo, **not** the brand's name, logo or packaging.

Sources are in `src/data/photoCredits.js`.

Most photos sit on a warm studio backdrop that matches the palette. Seven photos (Anua toner, BARE shimmer balm and all five The Ordinary products, whose dropper bottles stand on a mirror) are cut along hand-traced outlines by `scripts/product-studio.swift` from `product-photos/studio/`; the same script turns the blue behind Dokdo Cleanser, Dokdo Lotion and Birch Cream to sand. All four Beauty of Joseon products use the brand photos with their own backgrounds, cropped to 4:5 (originals in `product-photos/scenes/`). White-background originals are in `product-photos/white/` (not shipped with the site); `scripts/product-backdrop.swift` rebuilds the backdrops on a Mac.

Names, sizes and ingredients come from web listings and some general knowledge of the brands. Skincare prices are approximate (online shops, or the LurnLurn sample); they are **not** Cambodian shelf prices. PHKA and BARE prices are the ones on the brands' own websites in December 2026. Confirm every entry with the brand or a distributor before selling.

Makeup shows no ingredient lists (PHKA's product pages give none; BARE's were not checked), and it is kept out of the morning and evening routine. BARE's Cica Sunscreen was left out: its page does not state an SPF.

## Run it

Built and tested with Node 26 and npm 11. Older Node versions were not tried; Vite 8 requires Node 20.19+ or 22.12+.

```bash
npm install
```

```bash
npm run dev
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run photos` | Makes the small product photos for phones (Mac only) |
| `npm test` | Logic tests: translations, catalogue, cart, currency, search, routine, validation |

## What is included

- **Product discovery**: search in both languages, filters (concern, category, skin type, price, brand, ingredient, origin, lifestyle collection), sorting, saved products, side-by-side comparison of up to three.
- **My Skin Ritual**: morning and evening routines, daily check-off, product replacement, routine cost and budget. No streaks.
- **Shopping**: product pages, bag drawer and page, three-step guest checkout (delivery, payment, review), demo confirmation.
- **Cambodia**: Khmer and English, USD and KHR, Phnom Penh khans and provinces, KHQR and cash on delivery shown as demonstrations.

## Best sellers, new arrivals and clearance

The three groups at the top of the shop are set in `src/data/shelves.js`. The lists there are examples, not sales data. Clearance is a percentage off the price in `products.js`.

## Product photos

Save a photo in `src/assets/products/`, named after the product id in `src/data/products.js`, and it replaces the drawing (jpg, png or webp; 4:5 works best). For example `boj-relief-sun.jpg`. Use only photos you took yourself or that the brand or distributor allows you to use.

Then run `npm run photos` (on a Mac). It makes the 640 px copies in `src/assets/products/small/` that phones load, so the shop stays fast. Without a copy the full photo is used.

Add a credit in `src/data/photoCredits.js` for any photo you did not take or receive from the brand.

## Shop dashboard

Open `/dashboard`, or tap **Staff sign in** at the bottom of the shop (`Footer.jsx`; remove it if the shop does not want it public). Its design follows the owner's lurnlurn-beauty2 project, in Sbek's colours. Sign in with a demo account, no password: `owner@sbek.demo`, `manager@sbek.demo` or `staff@sbek.demo`.

| Page | Staff | Manager | Owner |
| --- | --- | --- | --- |
| Today: orders and alerts | ✓ | ✓ | ✓ |
| Orders: confirm, prepare, complete, cancel | ✓ | ✓ | ✓ |
| Products: add, edit, photo, price, stock, expiry date, hide | ✓ | ✓ | ✓ |
| Reviews: approve or hide | ✓ | ✓ | ✓ |
| Sales, coupons, routine sets, shop settings | | ✓ | ✓ |
| Team, and resetting the dashboard | | | ✓ |

To change what a role may do, edit `PERMISSIONS` in `src/data/roles.js`. The rules for stock, expiry, coupons, sales and sets are in `src/utils/store.js`; `src/contexts/StoreContext.jsx` checks the role before every change.

**This is a demonstration, not security.** There is no password, and everything is kept in one browser's `localStorage`, so people on other devices do not see each other's changes. Before real use it needs sign-in and a server that checks every permission (see "Connecting a backend"). Sales count demo orders from confirmed until cancelled; no money is received.

Changes made in the dashboard are laid over `products.js` and `shelves.js`, which stay as they are. Uploaded photos are shrunk to 640×800 and kept in the browser, which has room for a few dozen; a real shop needs file storage. New products use the brands in `src/data/taxonomy.js`, so add a new brand there first. Products nobody has counted stay on sale; 0 in stock or a past expiry date takes them off sale.

## Project layout

```
public/images/photos/   Editorial photos, two sizes each
src/
  components/           layout, common, products, checkout, routine
  pages/                One file per screen (routes are in App.jsx); dashboard/ is for the shop team
  contexts/             Language and currency, catalogue, bag, routine, overlays
  data/                 Demo products, locations, settings
  locales/              en.js and km.js
  services/             The seam where a backend plugs in
  hooks/                Animations, page titles, saved settings, add to bag
  utils/                Pure logic: money, search, recommendations, cart, validation
  styles/index.css      Design tokens and shared classes
tests/                  node:test
```

## Common changes

| Change | Where |
| --- | --- |
| Exchange rate (demo value 4100 KHR per USD, not live) | `src/data/config.js` → `CURRENCY` |
| Delivery options and fees | `src/data/config.js` → `DELIVERY_OPTIONS` |
| Contact channels (hidden until filled in) | Dashboard → Shop settings, or `src/data/config.js` → `CONTACT` |
| Products | `src/data/products.js` |
| Brands, concerns, ingredients, collections | `src/data/taxonomy.js` |
| Interface text | `src/locales/en.js` and `km.js` (the tests check the keys match) |
| Colours and type | `@theme` block in `src/styles/index.css` |
| Product matching rules | `src/utils/recommend.js` |

## Design system

"Warm editorial minimalism": Ivory `#F7F4ED`, Olive `#E8E8DC`, Forest `#303E32` for primary actions, Clay `#8B5850` used sparingly, Ink `#21231F`. Gilda Display for headings, Manrope for text, Kantumruy Pro for Khmer, all self-hosted. Corners are 0–8px, borders are thin and shadows are rare. Motion is short and respects "reduce motion".

Animations use [GSAP](https://gsap.com) (free, including for shops):

- `src/hooks/useMotion.js`: add `data-reveal` to anything on a page that calls `useReveal(ref)` and it rises in as it scrolls into view. Pages opened with Back show at once.
- `src/hooks/useGlide.js`: shop products glide to their new places when filtered or sorted.
- The home photo moves slightly with the scroll on laptops only, and the footer logo draws itself once.
- Animate whole lines, not letters or words: splitting Khmer text breaks its stacked characters.

## Connecting a backend

The interface gets data through `src/services/`, so screens should not need rewriting.

**Catalogue (Supabase database and Storage).** Replace the body of `listProducts()` in `catalogService.js` with a query that returns the same shape as `products.js`. Keep images in Storage. Turn on row level security, with public read on published products only.

**Accounts (Supabase Auth).** Saved products, routine and bag live in `ShopContext` and `RoutineContext`. After sign-in, sync them to per-user tables protected by row level security. Keep guest checkout.

**Orders and stock.** Replace `placeDemoOrder()` in `orderService.js` with a call to a server function that:

1. re-prices the cart from the database and never trusts totals from the browser,
2. checks and reserves stock,
3. creates the order.

**KHQR.** Use an authorised provider (for example through your bank or Bakong). Create the QR on the server, keep secrets there, and mark an order paid only after the provider's payment status is verified server-side. A browser redirect or a screenshot is not proof of payment.

**Environment variables.** Anything starting with `VITE_` is visible to every visitor. Never put a service-role key or payment secret in one.

**Hosting.** The site uses clean URLs, so configure the host to serve `index.html` for unknown paths.

## Privacy

Name, phone and address are held in memory during checkout and are not saved. `localStorage` (keys starting `sbek:`) keeps language, currency, bag, saved products, routine, budget, today's check-offs, demo orders without personal details, reviews and the dashboard's changes. The profile page can clear bag, saved products, routine, orders and reviews; the owner can reset the rest in Shop settings.

## Known limitations

Before launch:

- **Unverified catalogue.** Verify every product, price and ingredient list with a supplier, get permission to sell and show each brand. Authenticity badges and reviews stay empty until real.
- **Product photos may show older or foreign packs**. Replace them with photos of your own stock.
- **Khmer text needs review** by a native speaker.
- **Skin advice needs review** by a qualified professional.
- **Privacy and terms pages are drafts** and need legal review.
- **No contact details** are published, because none were provided.
- **No accounts, server, stock or real payments.** Everything runs in the browser.
- **Testing** was done in one Chromium-based browser at phone, tablet and desktop sizes. Safari, Firefox, real devices and screen readers have not been tried.

## Home page picture

`hero-products` is made by `scripts/hero-scene.swift`: cut-outs of five product photos from the shop, set on a drawn table, plinths and shadow. The packs are not redrawn. Their original photos belong to the brands, so the same permission rule applies.

## Photo credits

Product photo credits are in `src/data/photoCredits.js`. The people, texture and place photos below are from [Unsplash](https://unsplash.com/license) under the Unsplash License. They are illustrative: the people shown are not customers and do not endorse Sbek. Original files are at `https://images.unsplash.com/<id>`.

| File | Unsplash id |
| --- | --- |
| texture-cream | photo-1728994062543-74a1dc2c9392 |
| texture-dab | photo-1585945037805-5fd82c2e60b1 |
| texture-gel | photo-1595697373384-ce9a08ebe839 |
| foam-hands | photo-1508759073847-9ca702cec7d2 |
| apply-cream | photo-1660911582546-2897e25c3b26 |
| serum-linen | photo-1617897903246-719242758050 (Nataliya Melnychuk) |
| serum-shadow | photo-1608571423902-eed4a5ad8108 |

Not every person pictured is necessarily Cambodian or Southeast Asian. Commission local photography for launch.
