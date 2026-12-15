// Every fact the site states lives here. Change a number here and every page follows.
// Rule: nothing goes in this file unless the tellonce CLI (or the private licensing plan) backs it today.

export const SITE_TITLE = 'Tell Once: tell your AI once, every tool remembers';
export const SITE_DESCRIPTION =
  'One plain context file on your computer, synced into Claude Code, Codex and Gemini CLI. Secrets redacted, every change undoable. Free for early users. No account, no server, no tracking.';

// Paste the early access form link here (Tally or similar). While empty, early access buttons
// read "Early access opens soon" and do nothing, so nobody is sent to a form that does not exist.
export const WAITLIST_URL = '';

// Lemon Squeezy checkout link for Terminal. While empty, there is no buy button.
export const BUY_TERMINAL_URL = '';

// The site shows one plan only: Terminal. Never mention other plans, future tools or apps on the site.
// Right now Terminal is free for early users: everyone who installs before paid plans open.
// The CLI must match before it is published (today it still has a 30 day trial in src/license.js).
export const FREE_NOW = true;
export const TERMINAL = { name: 'Terminal', devices: 1 };
// When paid plans open, early users set their own monthly price for Terminal, anywhere in this range.
export const PRICE_RANGE = { min: 5, max: 20, step: 1, start: 10 };
export const REFUND_DAYS = 14;

// The tools Terminal writes to. Only these are named on the site.
export const TOOLS = [
  { name: 'Claude Code', file: '~/.claude/CLAUDE.md', scope: 'Every session' },
  { name: 'Codex CLI', file: '~/.codex/AGENTS.md', scope: 'Every session' },
  { name: 'Gemini CLI', file: '~/.gemini/GEMINI.md', scope: 'Every session' },
];

// Legal details. Fill these in before the site goes live; empty values show a visible "to fill" marker.
export const LEGAL = {
  owner: 'Nilesh Anand', // Your full legal name, or your company name if you register one.
  email: '', // A support address people can write to.
  country: 'India', // Where you live or the company is registered. Sets which laws and courts apply.
  updated: '14 December 2026',
};

// Payments run through a merchant of record: it handles checkout, sales tax, receipts and refunds.
export const PAYMENT_PROVIDER = 'Lemon Squeezy';
export const PAYMENT_PROVIDER_PRIVACY = 'https://www.lemonsqueezy.com/privacy';

// Licence check timings, copied from the CLI's src/license.js. Keep in step.
export const LICENCE = {
  recheckDays: 7, // RECHECK_DAYS
  offlineGraceDays: 30, // OFFLINE_GRACE_DAYS
};

// Proof points. Count them in the CLI repo on main (npm test); never round up.
export const PROOF = {
  version: '0.1.0',
  tests: 103,
  dependencies: 0,
  platforms: 'macOS, Windows and Linux',
};

// Last time the status section was checked against the CLI repo.
export const STATUS_CHECKED = '15 December 2026';

// The six promises. The home page shows the titles; the privacy page shows how to check each one.
// Every line must stay true of the CLI. Check them again whenever STATUS_CHECKED changes.
export const PROMISES = [
  {
    title: 'Never sends your file anywhere',
    check: `The only network calls are licence key checks with ${PAYMENT_PROVIDER}: when you add or remove a key, and about every ${LICENCE.recheckDays} days after. They send the key, the words "Tell Once CLI" with your system type, and an id for this copy of Tell Once. ${PAYMENT_PROVIDER} also sees your IP address, like any website. Watch it in a network monitor such as Little Snitch or LuLu.`,
  },
  {
    title: 'Never asks you to make an account',
    check: 'There is no sign up and no login. While Tell Once is free for you, nothing goes online at all.',
  },
  {
    title: 'Never tracks what you do',
    check: 'No analytics and no crash reports in the tool. This website has no cookies and no trackers. Look at the page source.',
  },
  {
    title: 'Never shows your private sections to an AI',
    check: 'Run tellonce show --synced to print exactly what your tools see. Private sections are not there, and secrets it recognises read [redacted]. Secret detection matches known patterns, so a password written in plain words can slip through.',
  },
  {
    title: 'Never edits your own lines in a file it did not import',
    check: 'In a file it did not import, everything outside the tellonce:start and tellonce:end markers stays as you wrote it. A file it did import is replaced on the first sync, and the original is kept.',
  },
  {
    title: 'Never holds your files hostage',
    check: 'If you stop paying, your file stays and your tools keep what was synced. tellonce unsync always works.',
  },
];
