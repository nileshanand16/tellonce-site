# tellonce-site

The website for [Tell Once](https://github.com/nileshanand16/tellonce). One static page built with
[Astro](https://astro.build), published on Cloudflare Pages.

Live: https://tellonce.pages.dev/

## Run it locally

```sh
npm install
npm run dev       # http://localhost:4321/
npm run build     # writes the site to dist/
```

Needs Node.js 22.23.4 or newer.

## Where things are

- `src/pages/index.astro`: the page, made of the sections below
- `src/components/`: one file per section (Hero, Steps, Features, Touches, Never, Compare, Onboarding, Pricing, Footer)
- `src/data/site.js`: links, prices and the install command, in one place
- `src/pages/privacy.astro`, `src/pages/terms.astro`: legal pages, using `src/layouts/Legal.astro`
- `src/scripts/`: small client scripts for motion
- `src/styles/global.css`: colours, fonts and spacing. Light and dark mode follow the visitor's system.

## Publishing

Cloudflare Pages builds and publishes the site on every push to `main`
(project `tellonce`, build command `npm run build`, output folder `dist`, Node version from `.node-version`).
Every pull request also runs a build through `.github/workflows/build.yml`, so a broken change shows up before it is merged.

## Custom domain

When a domain such as `tellonce.dev` is bought:

1. Add it to the `tellonce` project under Custom domains in the Cloudflare dashboard.
2. In `astro.config.mjs`, set `site` to `https://tellonce.dev`.
3. Update `BUY_URL` in the CLI to the new address.

## Privacy

No analytics, no cookies, no third-party requests. Fonts are served from this site.
