export const SITE_TITLE = 'Tell Once: tell your AI once, every tool remembers';
export const SITE_DESCRIPTION =
  'One plain file about how you work, kept in sync across Claude Code, Codex, Gemini CLI, Cursor and more. Local only. No account, no server, no tracking.';

// Paste the Tally (or other) waitlist form link here. While empty, early access buttons jump to the
// "Get started" section and the form button reads "Early access opens soon".
export const WAITLIST_URL = '';

// Teams & Enterprise contact (email link or form). While empty, the button points at the early access section.
export const CONTACT_URL = '';

// Pricing. Change numbers here only; every page reads them from this file.
export const TRIAL_DAYS = 30;
export const REMINDER_DAY = 25;
export const REFUND_DAYS = 14;
// Plans come from the private licensing plan, the single source of truth. Exactly four cards.
// Names must match what the CLI prints: Terminal (terminal tools) and Solo (adds apps and editors).
export const TERMINAL_MONTHLY = 5;
export const TERMINAL_YEARLY = 39;
export const SOLO_MONTHLY = 10;
export const SOLO_YEARLY = 79;
export const SOLO_DEVICES = 3;
// Founding lifetime is a launch offer on Terminal, not a fifth plan.
export const PRICE_LIFETIME = 59;
export const FOUNDING_SEATS = 200;
export const DEV_PASS_FREE_MONTHS = 3;
export const STUDENT_DISCOUNT = 50;

// Legal details. Fill these in before the site goes live; empty values show a visible "to fill" marker.
export const LEGAL = {
  owner: '', // Your full legal name, or your company name if you register one.
  email: '', // A support address people can write to.
  country: '', // Where you live or the company is registered. Sets which laws and courts apply.
  updated: '13 December 2026',
};

// Payments run through a merchant of record: it handles checkout, sales tax, receipts and refunds.
export const PAYMENT_PROVIDER = 'Lemon Squeezy';
export const PAYMENT_PROVIDER_PRIVACY = 'https://www.lemonsqueezy.com/privacy';

// Tools on each plan. Terminal covers the first list; Solo adds the second.
export const TERMINAL_TOOLS = ['Claude Code', 'Codex CLI', 'Gemini CLI'];
export const SOLO_TOOLS = ['Cursor', 'VS Code Copilot', 'Antigravity', 'Windsurf'];

// The version of the terminal tool that the site describes. Keep in step with the CLI's package.json.
export const VERSION = '0.1.0';
// Last time the status section was checked against reality.
export const STATUS_UPDATED = '13 December 2026';
