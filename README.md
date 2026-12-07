# Mirage Perfumes — website

Storefront for Mirage Perfumes (Bishkek, Kyrgyzstan). All site text is in Russian.
Built with **React + TypeScript + Vite**. No online payment: the cart sends a
ready-made order to WhatsApp.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install      # once, downloads dependencies
npm run dev      # starts a local site at http://localhost:5173 (auto-reloads on save)
npm run build    # makes the final site in the dist/ folder
npm run preview  # shows the built dist/ site locally
```

## Hosting (Cloudflare, free)

Live at https://mirage-perfumes.aydarov1582.workers.dev — hosted on Cloudflare
(Workers & Pages, free plan), connected to this GitHub repository.
Every push to `main` rebuilds and republishes the site automatically.
Cloudflare build settings: framework preset **Vite** (or none), build command
`npm run build`, output directory `dist`.

GitHub Actions (`.github/workflows/ci.yml`) only checks that the code builds.

## Where to change things

| What | File |
|---|---|
| Phone, WhatsApp, Instagram, pickup address, delivery, payment methods, cities | `src/config/site.ts` |
| Products (placeholders now) | `src/data/products.ts` |
| Reviews (placeholders now) | `src/data/reviews.ts` |
| Product photos | put files in `public/products/` and set `image: '/products/name.webp'` |
| Colours and fonts | top of `src/styles/global.css` (`:root` block) |
| Logo | `src/assets/logo.webp` and `src/assets/logo-mark.webp` |

## Project structure

```
src/
  config/site.ts            contacts, delivery, payment settings
  types/product.ts          the Product type (shape of every product)
  data/                     local products + reviews (temporary "database")
  services/
    productService.ts       ⬅ the ONLY place products are loaded from
    orderService.ts         ⬅ the ONLY place orders leave the site (WhatsApp today)
    useAsync.ts             helper to load async data in components
  context/                  shopping cart (saved in localStorage)
  components/               header, footer, product card, icons, etc.
  pages/                    one file per page
  styles/global.css         all styles, mobile-first
```

## Adding a CRM later

The site was built so a CRM can be plugged in by changing two files:

1. **`src/services/productService.ts`** — replace the body of `getProducts()` /
   `getProductBySlug()` with a `fetch()` to the CRM API and convert its answer to
   the `Product` type. Pages already wait for data asynchronously, so nothing else changes.
2. **`src/services/orderService.ts`** — in `submitOrder()`, POST the order to the CRM
   (creates a lead/deal) before or instead of opening WhatsApp.

Note: CRM API keys must never be placed in this front-end code (anyone could read
them). When the time comes, add a tiny server/serverless function
(e.g. Netlify/Vercel Functions) that holds the key and talks to the CRM.

## Routing

Addresses look like `site.kg/#/catalog` (HashRouter), which works on any host.
For clean addresses (`site.kg/catalog`), switch to `BrowserRouter` in `src/main.tsx`
and add a "rewrite everything to /index.html" rule on your host.
