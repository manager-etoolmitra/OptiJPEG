# OptiJPEG — Astro.js Exact-Size JPEG Optimizer

Mobile-first, **light-theme only (Navy Blue & Gold)** website built with **Astro.js** for compressing JPEG, PNG, and WebP images to exact file-size targets completely inside the browser.

## Pages Included
- `/` — Main optimizer & hub
- `/compress-jpeg-to-15kb/` — Dedicated 15 KB ultra-strict signature page
- `/compress-jpeg-to-20kb/` — Dedicated 20 KB signature & exam-form page
- `/compress-jpeg-to-30kb/` — Dedicated 30 KB PAN, NEET, JEE & scholarship page
- `/compress-jpeg-to-50kb/` — Dedicated 50 KB passport & govt-form page
- `/compress-jpeg-to-100kb/` — Dedicated 100 KB ID proof & portal page
- `/compress-jpeg-to-150kb/` — Dedicated 150 KB admit card & resume page
- `/compress-jpeg-to-200kb/` — Dedicated 200 KB certificates & resume page
- `/compress-jpeg-to-500kb/` — Dedicated 500 KB email & blog-banner page
- `/compress-jpeg-to-1mb/` — Dedicated 1 MB HD photography page
- `/compress-jpeg-to-2mb/` — Dedicated 2 MB DSLR & print-prep page
- `/target-sizes/` — Target size directory & comparison table
- `/about/`, `/privacy-policy/`, `/terms/`, `/contact/`, `/404.html`

## Technical SEO
- `@astrojs/sitemap` automatically generates `sitemap-index.xml` and `sitemap-0.xml` with page priorities.
- `public/robots.txt`, `public/site.webmanifest`, `public/favicon.svg`, and branded `public/og-default.png`.
- Unique `<title>`, meta description, canonical URL, Open Graph, Twitter Card, and JSON-LD (`Organization`, `WebSite`, `WebApplication`, `BreadcrumbList`, `HowTo`, `FAQPage`).

## Quick Commands
```bash
npm install
npm run dev      # local development
npm run build    # static production build -> dist/
npm run preview  # preview dist/
```

## Customizing & Upgrading
1. **Change domain:** Update `SITE_URL` in `astro.config.mjs`, `SITE.url` in `src/data/site.ts`, and `Sitemap:` in `public/robots.txt`.
2. **Add a new target size page (e.g. `15 KB` or `30 KB`):** Add a single entry to `TARGET_PAGES` in `src/data/targetPages.ts` — the page, nav/footer links, comparison table, and sitemap update automatically.
3. **Upgrade Astro:** Run `npm update astro @astrojs/sitemap` or `npx @astrojs/upgrade`.
