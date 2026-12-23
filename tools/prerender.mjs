/**
 * Last step of `npm run build`.
 * Writes a finished HTML file for every page (dist/catalog.html,
 * dist/perfume/dior-sauvage-edp.html, ...), each with its own title,
 * description and preview picture. Search engines and messengers read
 * these files; visitors see content before the JavaScript has loaded.
 * Also writes 404.html, robots.txt and, when SITE_URL is set, sitemap.xml.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = 'dist';
const SERVER = 'node_modules/.tmp/server';
const { absolute, checkProducts, getProducts, pageMeta, renderPage, SITE } = await import(
  pathToFileURL(join(process.cwd(), SERVER, 'entry-server.js')).href
);

const products = await getProducts();
const { errors, warnings } = checkProducts(products, (p) => existsSync(join('public', p)));
warnings.forEach((w) => console.warn(`! ${w}`));
if (errors.length) {
  console.error(`\nPlease fix src/data/products.ts:\n - ${errors.join('\n - ')}\n`);
  process.exit(1);
}

const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Load the two fonts of the first screen early, so headings don't jump.
const fonts = readdirSync(join(DIST, 'assets')).filter((f) => /-cyrillic-wght-normal.*\.woff2$/.test(f));
const preload = fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin />`);

function head(path) {
  const m = pageMeta(path, products);
  const url = SITE.url && !m.noindex ? absolute(path) : '';
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    m.noindex && '<meta name="robots" content="noindex" />',
    url && `<link rel="canonical" href="${esc(url)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    '<meta property="og:locale" content="ru_RU" />',
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:image" content="${esc(absolute(m.image))}" />`,
    url && `<meta property="og:url" content="${esc(url)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    ...preload,
    ...(m.jsonLd ?? []).map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`),
  ].filter(Boolean).join('\n    ');
}

async function write(path, file) {
  const body = await renderPage(path, products);
  const html = template
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head(path))
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  const out = join(DIST, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

const publicPages = ['/', '/catalog', '/finder', '/delivery', '/contacts', ...products.map((p) => `/perfume/${p.slug}`)];
for (const path of [...publicPages, '/favorites', '/cart']) {
  await write(path, path === '/' ? 'index.html' : `${path.slice(1)}.html`);
}
await write('/404', '404.html');

let robots = 'User-agent: *\nAllow: /\n';
if (SITE.url) {
  const urls = publicPages.map((p) => `  <url><loc>${absolute(p)}</loc></url>`).join('\n');
  writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  robots += `Sitemap: ${absolute('/sitemap.xml')}\n`;
} else {
  console.warn('! SITE_URL is not set: no sitemap, and shared links show no picture (see README).');
}
writeFileSync(join(DIST, 'robots.txt'), robots);
rmSync(SERVER, { recursive: true, force: true });
console.log(`Wrote ${publicPages.length + 3} pages.`);
