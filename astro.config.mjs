// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages project site. When a custom domain (e.g. tellonce.dev) is added,
// set `site` to that domain, remove `base`, and add public/CNAME.
export default defineConfig({
  site: 'https://nileshanand16.github.io',
  base: '/tellonce-site',
  devToolbar: { enabled: false },
});
