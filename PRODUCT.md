# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers who live in the terminal and switch between two or more AI coding tools (Claude Code, Codex CLI,
Gemini CLI, Cursor and similar). They are tired of writing the same rules about how they work into each
tool's own file, and of those files drifting apart.

## Product Purpose

Tell Once is a local CLI plus Claude Code plugin. The user keeps one plain context file
(`~/.tellonce/context.md`) and Tell Once syncs it into each tool's own file: `~/.claude/CLAUDE.md`,
`~/.codex/AGENTS.md`, `~/.gemini/GEMINI.md`, and per-project `.cursor/rules/tellonce.mdc`.
The site succeeds when a visitor understands "write it once, every tool gets it" and starts the trial.

## Positioning

The one idea to remember: one file, every tool. Write your rules once and every AI tool picks them up.
Supporting facts: it runs only on the user's computer (no account, no server, no telemetry), it writes only
inside its own marked block, backs files up first, and one command undoes everything.

## Operating Context

Visitors arrive from developer channels and judge the product by trying it. The site has a live in-browser
demo that mirrors the real CLI's render and secret-redaction rules, and a terminal demo of real commands.

## Capabilities and Constraints

- Plans and prices live in `src/data/site.js`: a 30 day trial, Terminal (terminal tools) and Solo
  (adds Cursor, VS Code Copilot, Antigravity, Windsurf), plus Teams and Enterprise. Exactly four plan cards.
- Plan names and `TRIAL_DAYS` must match the CLI repo.
- Waitlist and contact links are still empty; early access is not open yet.
- Static Astro site, plain CSS, no tracking.

## Brand Commitments

- Keep the logo mark: the black rounded square with the arrow and dot.
- Keep the live demo (type a rule, watch it reach each tool) and the terminal demo.
- Keep the current wording: headlines and copy stay as written.
- Everything else visual is open. The current look is evidence, not a commitment.
- Voice: plain, short sentences, no dashes as punctuation.

## Evidence on Hand

Real product, real commands and real output in the demos. No testimonials, user counts, logos or press yet;
do not invent any.

## Product Principles

- Show, don't claim: the demos prove the product.
- Local and private by default, and say so plainly.
- Never touch what isn't ours: honest about exactly what is written and where.
- Plain language over marketing language.
