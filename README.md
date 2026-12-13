# tellonce-site

The website for [Tell Once](https://github.com/nileshanand16/tellonce). One static page built with
[Astro](https://astro.build), published to GitHub Pages.

Live: https://nileshanand16.github.io/tellonce-site/

## Run it locally

```sh
npm install
npm run dev       # http://localhost:4321/tellonce-site/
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

Every push to `main` builds and publishes the site through `.github/workflows/deploy.yml`.
Pull requests only build, so a broken change shows up before it is merged.

## Custom domain

When a domain such as `tellonce.dev` is bought:

1. Add `public/CNAME` containing just the domain.
2. In `astro.config.mjs`, set `site` to `https://tellonce.dev` and remove `base`.
3. Point the domain's DNS at GitHub Pages and enable HTTPS in the repo's Pages settings.

## Privacy

No analytics, no cookies, no third-party requests. Fonts are served from this site.
