// One shared, in-page copy of what Tell Once does, used by the hero editor and the terminal.
// It is a small mirror of the real tool's rules (src/render.js and src/secrets.js in the CLI):
// private sections never sync, secrets become [redacted], and only the marked block is written.
// Nothing here leaves the page.

export interface SyncResult {
  id: string;
  time: string;
  lines: string[];
  changed: Set<string>;
  redactions: number;
  privateSections: number;
  undone?: string;
  /** True when the tools' files came out exactly as before (for example, only a private section changed). */
  unchanged: boolean;
  /** True after `tellonce unsync`: the block is gone from every file. */
  removed: boolean;
}

type Listener = (source: string, result: SyncResult) => void;

// Same shape as the CLI: a label needs a separator ("pin: 1234", "token = x"). Only password words
// also match without one, and then only when the value has a digit or symbol ("password Hunter22!").
// So "pin 4 spaces for indent" stays as written, like it does in the real tool.
const LABELLED =
  /\b(password|passwd|pwd|passcode|passphrase|pin|otp|secret|api[ _-]?key|access[ _-]?key|token|credentials?|key)\b(\s*(?:\bis\b\s*:?|=>|->|:|=)\s*)(\S+)/gi;
const LOOSE = /\b(password|passwd|pwd|passcode|passphrase)(\s+)(\S*[\d@#$%^&*!]\S*)/gi;
// Key formats and minimum lengths copied from the CLI's token list (src/secrets.js).
const KEY_FORMATS =
  /\bsk-ant-[\w-]{20,}|\bsk-(?:proj-|svcacct-)?[\w-]{20,}|\b(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]{16,}|\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bgithub_pat_\w{20,}|\bglpat-[\w-]{20,}|\b(?:AKIA|ASIA)[0-9A-Z]{16}\b|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAIza[\w-]{35}\b|\bhf_[A-Za-z0-9]{30,}\b|\bnpm_[A-Za-z0-9]{36}\b|\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}|(?<![A-Za-z0-9/+])[A-Za-z0-9/+]{40}(?![A-Za-z0-9/+=])/g;
const HEADING = /^(#{1,6})\s+(.*)$/;
const PRIVATE_HEADING = /\(private\)\s*$/i;

export const START_MARK = '<!-- tellonce:start -->';
export const END_MARK = '<!-- tellonce:end -->';
export const MANAGED_NOTE =
  '<!-- Managed by Tell Once. Edit ~/.tellonce/context.md and run `tellonce sync`. Changes made here are overwritten. -->';

export const SECTIONS: Record<string, string> = {
  about: 'About me',
  rules: 'My rules',
  projects: 'Projects',
  decisions: 'Decisions',
};

export const STARTER = `# About me
- Backend engineer. TypeScript and Go, on macOS.

# My rules
- Use pnpm, not npm
- Run the tests before you say it works
- Ask before running migrations

# Job search (private)
- Talking to two companies. Keep this to myself.
`;

/** Redacts one line the way the CLI does. Returns the new line and how many values were hidden. */
export function redact(line: string): { text: string; hits: number } {
  let hits = 0;
  const hide = (_m: string, label: string, sep: string) => {
    hits++;
    return `${label}${sep}[redacted]`;
  };
  const text = line
    .replace(LABELLED, hide)
    .replace(LOOSE, hide)
    .replace(KEY_FORMATS, () => {
      hits++;
      return '[redacted]';
    });
  return { text, hits };
}

/** What the AI tools see: private sections dropped, secrets redacted, blank runs collapsed. */
export function render(source: string): { lines: string[]; redactions: number; privateSections: number } {
  const out: string[] = [];
  let redactions = 0;
  let privateSections = 0;
  let skipLevel = 0;
  for (const raw of source.split('\n')) {
    const heading = raw.match(HEADING);
    if (heading) {
      const level = heading[1].length;
      if (skipLevel && level > skipLevel) continue;
      skipLevel = 0;
      if (PRIVATE_HEADING.test(heading[2])) {
        skipLevel = level;
        privateSections++;
        continue;
      }
    } else if (skipLevel) continue;
    const { text, hits } = redact(raw);
    redactions += hits;
    if (text.trim() === '' && (out.length === 0 || out[out.length - 1] === '')) continue;
    out.push(text.trimEnd());
  }
  while (out.length && out[out.length - 1] === '') out.pop();
  return { lines: out, redactions, privateSections };
}

const listeners = new Set<Listener>();
const history: string[] = [];
let source = STARTER;
let synced: string[] = render(STARTER).lines;
let lastId = '';
let removed = false;

const newId = () => Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

function emit(undone?: string): SyncResult {
  const { lines, redactions, privateSections } = render(source);
  const before = new Set(synced);
  const changed = new Set(lines.filter((l) => l.trim() && !before.has(l)));
  const unchanged = lines.length === synced.length && lines.every((l, i) => l === synced[i]);
  synced = lines;
  lastId = newId();
  const result = { id: lastId, time: clock(), lines, changed, redactions, privateSections, undone, unchanged, removed };
  for (const fn of listeners) fn(source, result);
  return result;
}

export const studio = {
  get source() {
    return source;
  },
  get synced() {
    return synced;
  },
  get lastId() {
    return lastId;
  },
  get removed() {
    return removed;
  },
  /** Line count and rough token count, the way the CLI reports them. */
  get size() {
    const text = synced.join('\n');
    return { lines: synced.filter((l) => l.trim()).length, tokens: Math.ceil(text.length / 4) };
  },
  /** Like `tellonce unsync`: take the block out of every file. The context file stays. */
  unsync(): SyncResult {
    removed = true;
    return emit();
  },
  /** Like `tellonce sync`: write the block again. */
  resync(): SyncResult {
    removed = false;
    synced = [];
    return emit();
  },
  get canUndo() {
    return history.length > 0;
  },
  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  /** Sync what is already there, without adding an undo step (first paint). */
  refresh(): SyncResult {
    synced = [];
    return emit();
  },
  /** Save new text and sync it. Each sync is one step that can be undone. */
  sync(next: string): SyncResult | null {
    if (next === source) return null;
    history.push(source);
    source = next;
    removed = false;
    return emit();
  },
  undo(): SyncResult | null {
    const previous = history.pop();
    if (previous === undefined) return null;
    const undone = lastId;
    source = previous;
    return emit(undone);
  },
  /** Like `tellonce add <section> "<fact>"`: refuses secrets, then adds the line under its section. */
  add(section: string, fact: string): { ok: true; title: string } | { ok: false; secret: string } | { ok: false; unknown: true } {
    const title = SECTIONS[section.toLowerCase()];
    if (!title) return { ok: false, unknown: true };
    if (redact(fact).hits) {
      const labelled = [...fact.matchAll(LABELLED)][0] ?? [...fact.matchAll(LOOSE)][0];
      const name = labelled ? labelled[1].toLowerCase() : 'key';
      const value = fact.match(KEY_FORMATS)?.[0] ?? labelled?.[3] ?? '';
      return { ok: false, secret: `${name}: ${value.slice(0, 2)}${'*'.repeat(Math.min(8, Math.max(2, value.length - 2)))}` };
    }
    const lines = source.replace(/\n+$/, '').split('\n');
    const at = lines.findIndex((l) => l.replace(/^#+\s*/, '') === title);
    if (at === -1) lines.push('', `# ${title}`, `- ${fact}`);
    else {
      let end = at + 1;
      while (end < lines.length && !HEADING.test(lines[end])) end++;
      while (end > at + 1 && lines[end - 1].trim() === '') end--;
      lines.splice(end, 0, `- ${fact}`);
    }
    this.sync(`${lines.join('\n')}\n`);
    return { ok: true, title };
  },
};
