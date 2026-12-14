# Project Instructions: Tell Once website (tellonce-site)

@AGENTS.md

## What this repo is, and what it is not
- This repo is only the marketing website for Tell Once: one static Astro page plus the privacy and terms pages.
- The product itself (the `tellonce` CLI and the Claude Code plugin) lives in a separate repo,
  `nileshanand16/tellonce`. Never copy CLI code, tests or plugin files into this repo, and never
  import from it. The site describes the product; it does not run it.
- Nothing here talks to a server. No analytics, no cookies, no third-party requests. Fonts are self-hosted.

## Keep the two repos in step
- Plan names on the site must match what the CLI prints (`PLAN_LABELS` in the CLI's `src/license.js`):
  **Terminal** is terminal tools only (Claude Code, Codex CLI, Gemini CLI); **Solo** adds Cursor and the ChatGPT
  version today, and VS Code Copilot, Antigravity and Windsurf once they are built. Never list an unbuilt tool as working.
- The trial length here (`TRIAL_DAYS` in `src/data/site.js`) must match `TRIAL_DAYS` in the CLI.
- The CLI's `BUY_URL` points at this site's `#pricing` section. If the site moves, update `BUY_URL` too.

## Tech stack
- Astro, plain `.astro` components and a little client-side TypeScript in `<script>` tags. No UI framework.
- Node >= 22.23.4. Run `npm run dev` and `npm run build` (writes `dist/`).

## Where things are
- `src/pages/index.astro`: the home page, made of one component per section in `src/components/`
- `src/pages/privacy.astro`, `src/pages/terms.astro`: legal pages, using `src/layouts/Legal.astro`
- `src/data/site.js`: every link, price and limit. Change numbers only here; components read them.
- `src/styles/global.css`: colours, type and spacing. Tell Once's own look: "one file, many tools".
  Follows the visitor's system appearance (light and dark), with no switch on the site. Every colour is a token with a
  light and a dark value; components never hard-code colours. One orange accent (the logo dot) for the source file and
  the main button and the "#" of headings, nothing else orange. The page reads like the context file: section headings
  are short markdown lines in mono (`# Safety`, `## Terminal`), text is left aligned, panels are flat with hairline
  borders, buttons are 44px tall with small corners. No icon tiles, no slogan pairs, no gloss or glow.
  System San Francisco for reading text: 17px, nothing under 13px. System mono for headings, files and commands.
  All text passes 4.5:1 contrast in both appearances (check with `.claude/skills/apple-hig/scripts/contrast.mjs`
  when it is installed). The branching line from the logo is the recurring shape (hero diagram, safety tree).
  Do not copy another product's signature visuals.
- A plan or action that is not open yet shows a `.pending` status line, never a greyed-out button.
- Every terminal output on the site must be real output from the CLI (only `~` path shortening and marked cuts).
- `src/scripts/`: small client scripts for motion

## Rules
- User-facing text: plain, short sentences, no dashes as punctuation. Never more than four plans.
- Prices and plans come from the private licensing plan, which never goes into this repo.
- Never commit private files: `*_CONTEXT.md`, business or licensing plans, `.env`, `.claude/`.
- Every change goes on its own branch and reaches `main` through a pull request whose build passes.
  Pushing to `main` publishes the site.
- Commits: one plain-English sentence describing the change. No Conventional Commits prefixes.
