// Every fact the site states lives here. Change a number here and every page follows.
// Rule: nothing goes in this file unless the tellonce CLI (or the private licensing plan) backs it today.

export const SITE_TITLE = 'Tell Once: tell your AI once, every tool remembers';
export const SITE_DESCRIPTION =
  'One plain context file on your computer, synced into Claude Code, Codex and Gemini CLI. Secrets redacted, every change undoable. No account, no server, no tracking.';

// Paste the early access form link here (Tally or similar). While empty, early access buttons
// read "Early access opens soon" and do nothing, so nobody is sent to a form that does not exist.
export const WAITLIST_URL = '';

// Teams & Enterprise contact (email link or form). While empty, the button reads "Contact opens soon".
export const CONTACT_URL = '';

// Plans. Source of truth: the private licensing plan. Names must match the CLI's PLAN_LABELS.
export const TRIAL_DAYS = 30; // must match TRIAL_DAYS in the CLI's src/license.js
export const REMINDER_DAYS_LEFT = 5; // the CLI starts a one-line reminder when this many days are left
export const REFUND_DAYS = 14;
export const TERMINAL = { name: 'Terminal', monthly: 5, yearly: 39, devices: 1 };
export const SOLO = { name: 'Solo', monthly: 10, yearly: 79, devices: 3 };
export const PRICE_LIFETIME = 59; // founding offer on Terminal, not a fifth plan
export const FOUNDING_SEATS = 200;
export const DEV_PASS_FREE_MONTHS = 3;
export const STUDENT_DISCOUNT = 50;

/** Percent saved by paying yearly instead of twelve months, rounded down so it is never overstated. */
export const yearlySaving = (plan) => Math.floor((1 - plan.yearly / (plan.monthly * 12)) * 100);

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
  owner: '', // Your full legal name, or your company name if you register one.
  email: '', // A support address people can write to.
  country: '', // Where you live or the company is registered. Sets which laws and courts apply.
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
  tests: 92,
  dependencies: 0,
  platforms: 'macOS, Windows and Linux',
};

// Last time the status section was checked against the CLI repo.
export const STATUS_CHECKED = '14 December 2026';
