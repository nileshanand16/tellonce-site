export const SITE_TITLE = 'Tell Once: tell your AI once, every tool remembers';
export const SITE_DESCRIPTION =
  'One plain file about how you work, kept in sync across Claude Code, Codex, Gemini CLI, Cursor and more. Local only. No account, no server, no tracking.';

// Paste the Tally (or other) waitlist form link here. While empty, early access buttons jump to the
// "Get started" section and the form button reads "Early access opens soon".
export const WAITLIST_URL = '';

// Enterprise contact (email link or form). While empty, the Enterprise button says it opens soon.
export const CONTACT_URL = '';

// Pricing. Change numbers here only; every page reads them from this file.
export const TRIAL_DAYS = 30;
export const REMINDER_DAY = 25;
export const REFUND_DAYS = 14;
// Plans come from LICENSING_PLAN.md (private), the single source of truth. Never more than four plans.
export const PRICE_MONTHLY = 5; // Personal
export const PRICE_YEARLY = 39; // Personal
export const PRO_MONTHLY = 9;
export const PRO_YEARLY = 79;
export const TEAM_MONTHLY = 12; // per person
export const TEAM_YEARLY_PER_MONTH = 10; // per person, billed yearly
export const TEAM_MIN = 3;
export const TEAM_MAX = 50;
export const PRO_DEVICES = 3;
// Founding lifetime is a launch offer on Personal, not a fifth plan.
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

export const TOOLS = ['Claude Code', 'Codex', 'Gemini CLI', 'Cursor', 'Antigravity', 'VS Code Copilot'];

// Proof points shown on the site. Update when they change; never round up.
export const PROOF = {
  tests: 69,
  dependencies: 0,
  platforms: 'macOS, Windows and Linux',
};
