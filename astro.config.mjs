// @ts-check
import { defineConfig } from 'astro/config';

// Hosted on Cloudflare Pages at the root of tellonce.pages.dev, so there is no `base`.
// If a custom domain (e.g. tellonce.dev) is added in Cloudflare, set `site` to that domain.
export default defineConfig({
  site: 'https://tellonce.pages.dev',
  devToolbar: { enabled: false },
});
