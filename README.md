# Mirage Perfumes: website

Storefront for Mirage Perfumes (Bishkek, Kyrgyzstan). All site text is in Russian.
Built with **React + TypeScript + Vite**. No online payment: the cart sends a
ready-made order to WhatsApp.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install      # once, downloads dependencies
npm run dev      # local site at http://localhost:5173, reloads on save
npm test         # checks search, scent finder, orders
npm run build    # makes the final site in dist/ and checks your product list
npm run preview  # runs the built site exactly like Cloudflare does (build first)
```

## Before you advertise the site

1. **Products.** Replace the examples in `src/data/products.ts`. The steps are at
   the top of that file. When everything is real, set `CATALOG_IS_SAMPLE = false`.
2. **Site address.** In Cloudflare open the Worker, then **Settings → Build →
   Variables**, add `SITE_URL` = `https://your-address` and rebuild. Without it,
   links shared in WhatsApp and Telegram show no picture, and there is no sitemap.
3. **Reviews.** Add real ones to `src/data/reviews.ts`. The section appears by itself.

## Where to change things

| What | File |
|---|---|
| Phone, WhatsApp, Instagram, pickup, delivery, payment, cities | `src/config/site.ts` |
| Products and prices | `src/data/products.ts` |
| Product photos | put in `public/products/`, then set `image: '/products/name.webp'` |
| Reviews | `src/data/reviews.ts` |
| Colours and fonts | top of `src/styles/global.css` (`:root` block) |
| Page titles and descriptions for Google and link previews | `src/lib/seo.ts` |
| Which note belongs to which scent family | `src/lib/scent.ts` |
| Cyrillic spellings for search ("диор") | `src/lib/search.ts` and `aliases` of a product |

## Project structure

```
src/
  config/site.ts            contacts, delivery, payment settings
  data/                     products and reviews (temporary "database")
  services/
    productService.ts       the ONLY place products are loaded from
    orderService.ts         the ONLY place orders leave the site
  lib/                      search, scent finder, page titles, storage
  context/                  catalog, cart and favourites for all components
  components/  pages/       what you see
  styles/global.css         all styles, mobile-first
worker/index.ts             small server part: passes orders to Telegram or a CRM
tools/prerender.mjs         writes a finished HTML file for every page
tools/*.py                  made the bottle and scent pictures (not needed to run the site)
```

The bottle pictures are illustrations, not photos of the real bottles, and the
perfume page says so. A real photo replaces the picture as soon as you add it.

## Orders into Telegram or a CRM

WhatsApp only gets an order after the customer presses "Send" there. To also get
every order straight away:

1. In Cloudflare open the Worker, then **Settings → Variables and Secrets**, and add as *Secret*:
   - for Telegram: `TELEGRAM_BOT_TOKEN` (from @BotFather) and `TELEGRAM_CHAT_ID`;
   - for a CRM: `CRM_WEBHOOK_URL`, the address that receives the order as JSON.
2. Set `ordersApi: true` in `src/config/site.ts` and push.

Keys never go into the code: this repository is public. To load **products** from
a CRM, change only `getProducts()` in `src/services/productService.ts`.

## Hosting (Cloudflare, free)

Every push to `main` rebuilds and publishes the site. Build command
`npm run build`, deploy command `npx wrangler deploy`. Settings are in
`wrangler.jsonc`; its `name` must match the Worker's name in the dashboard.
GitHub Actions (`.github/workflows/ci.yml`) only checks that the code works.
