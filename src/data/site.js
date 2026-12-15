// Every fact the site states lives here. Change a number here and every page follows.
// Rule: nothing goes in this file unless the tellonce CLI (or the private licensing plan) backs it today.

export const SITE_TITLE = 'Tell Once: tell your AI once, every tool remembers';
export const SITE_DESCRIPTION =
  'One plain context file on your computer, synced into Claude Code, Codex and Gemini CLI. Secrets redacted, every change undoable. Free for early users. No account, no server, no tracking.';

// Paste the early access form link here (Tally or similar). While empty, early access buttons
// read "Early access opens soon" and do nothing, so nobody is sent to a form that does not exist.
export const WAITLIST_URL = '';

// Lemon Squeezy checkout links for each plan. While empty, that plan shows no buy button,
// so nobody is sent to a checkout that does not exist. Prices still come from TERMINAL and SOLO below.
export const BUY_TERMINAL_URL = '';
export const BUY_SOLO_URL = '';

// Teams & Enterprise contact (email link or form). While empty, the button reads "Contact opens soon".
export const CONTACT_URL = '';

// Plans. Source of truth: the private licensing plan. Names must match the CLI's PLAN_LABELS.
// Right now Terminal is free for early users: everyone who installs before paid plans open.
// The CLI must match before it is published (today it still has a TRIAL_DAYS trial in src/license.js).
export const FREE_NOW = true;
// When paid plans open, early users choose their founding price first: one of these three, a month.
export const TERMINAL = { name: 'Terminal', monthly: 5, devices: 1 };
export const SOLO = { name: 'Solo', monthly: 10, devices: 3 };
export const SUPPORTER = { name: 'Solo, supporter price', monthly: 20 }; // a Solo licence at a higher price, not a new plan
export const REFUND_DAYS = 14;

// What the CLI writes today. `plan` is the cheapest plan that syncs it.
export const TOOLS = [
  { name: 'Claude Code', file: '~/.claude/CLAUDE.md', scope: 'Every session', plan: 'Terminal' },
  { name: 'Codex CLI', file: '~/.codex/AGENTS.md', scope: 'Every session', plan: 'Terminal' },
  { name: 'Gemini CLI', file: '~/.gemini/GEMINI.md', scope: 'Every session', plan: 'Terminal' },
  { name: 'Cursor', file: '.cursor/rules/tellonce.mdc', scope: 'Per project', plan: 'Solo' },
];
// Planned for Solo, not built. Never list these as working.
export const TOOLS_PLANNED = ['VS Code Copilot', 'Antigravity', 'Windsurf'];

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
