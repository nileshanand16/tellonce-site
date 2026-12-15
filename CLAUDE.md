# Project Instructions: Tell Once website (tellonce-site)

@AGENTS.md

## What this repo is, and what it is not
- This repo is only the marketing website for Tell Once: one static Astro page plus the privacy and terms pages.
- The product itself (the `tellonce` CLI and the Claude Code plugin) lives in a separate repo,
  `nileshanand16/tellonce`. Never copy CLI code, tests or plugin files into this repo, and never
  import from it. The site describes the product; it does not run it.
- Nothing here talks to a server. No analytics, no cookies, no third-party requests. Fonts are self-hosted.

## Keep the two repos in step
- The site shows one plan only: **Terminal** (Claude Code, Codex CLI, Gemini CLI). Its name must match the CLI's
  `PLAN_LABELS`. Never mention other plans, Cursor, future tools, apps or team plans anywhere on the site: they are
  not public yet. Real CLI output that names them is cut, and the cut is marked `[cut]`.
- Terminal is free for early users until paid plans open (`FREE_NOW` in `src/data/site.js`). The CLI must not end
  free use before then: its 30 day trial (`TRIAL_DAYS` in the CLI) has to change before the CLI is published.
- When paid plans open, early users pay the monthly price they set on the site's slider (`PRICE_RANGE`: $5 to $20).
- The CLI's `BUY_URL` points at this site's `#pricing` section. If the site moves, update `BUY_URL` too.

## Tech stack
- Astro, plain `.astro` components and a little client-side TypeScript in `<script>` tags. No UI framework.
- Node >= 22.23.4. Run `npm run dev` and `npm run build` (writes `dist/`).

## Where things are
- `src/pages/index.astro`: the home page, made of one component per section in `src/components/`
- `src/pages/privacy.astro`, `src/pages/terms.astro`: legal pages, using `src/layouts/Legal.astro`
- `src/data/site.js`: every link, price and limit. Change numbers only here; components read them.
- `src/styles/global.css`: colours, type and spacing. Tell Once's own look: "one file, many tools".
  Premium and quiet: very large display type, a lot of space, real product pictures, motion that follows the scroll.
  The whole site is always light (paper), whatever the visitor's system appearance, with no switch on the site.
  Only the hero's editor window is dark (`.dark`), as a real product picture. Every colour is a `light-dark()` token; components never hard-code colours.
  Pen and ink: writing paper, text in blue-black ink. No violet or neon
  gradients: they read as a stock AI site. One cobalt pen ink accent (#365ea6, dark #113984) (the logo dot) for your one file, the lines that
  carry it, the main button and section labels. Keep it ink blue like a blue ink drawing on cream paper (#f7f1e3), never a bright tech blue.
  A second ink, vermilion (#c2452d, text #b83f28), is the red correction pen: used sparingly for marks, underlines,
  label dots, the free price and warm glows. Cobalt stays the main colour; vermilion never fills a button.
  Each section opens with a short accent label and one large statement headline that is true of the product.
  Buttons are pill shaped and 44px tall. No icon tiles. Gradients are welcome but only in cobalt ink, vermilion and paper
  (the `--grad-*` tokens and the pen shades), soft and quiet, and text on them passes 4.5:1 at every stop.
  System San Francisco for all text: 17px reading size, nothing under 13px. System mono only for files and commands.
  All text passes 4.5:1 contrast (check with `.claude/skills/apple-hig/scripts/contrast.mjs`
  when it is installed). The branching line from the logo is the signature shape (the hero sync picture, the how it works steps).
  Do not copy another product's signature visuals.
- A plan or action that is not open yet shows a `.pending` status line, never a greyed-out button.
- Every terminal output on the site must be real output from the CLI (only `~` path shortening and marked cuts).
- `src/scripts/`: small client scripts for motion

## Rules
- User-facing text: plain, short sentences, no dashes as punctuation. Only one plan is shown.
- Prices and plans come from the private licensing plan, which never goes into this repo.
- Never commit private files: `*_CONTEXT.md`, business or licensing plans, `.env`, `.claude/`.
- Every change goes on its own branch and reaches `main` through a pull request whose build passes.
  Pushing to `main` publishes the site.
- Commits: one plain-English sentence describing the change. No Conventional Commits prefixes.
