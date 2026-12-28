import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Change this single URL to your live domain before deploying.
export const SITE_URL = 'https://optijpeg.com';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'auto'
  },
  integrations: [
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date('2026-12-28'),
      serialize(item) {
        if (item.url === `${SITE_URL}/`) {
          item.priority = 1.0;
          item.changefreq = 'weekly';
        } else if (item.url.includes('/compress-jpeg-to-')) {
          item.priority = 0.9;
          item.changefreq = 'weekly';
        } else if (item.url.includes('/target-sizes/')) {
          item.priority = 0.85;
        } else if (
          item.url.includes('/privacy-policy/') ||
          item.url.includes('/terms/')
        ) {
          item.priority = 0.3;
          item.changefreq = 'yearly';
        }
        return item;
      }
    })
  ]
});
