// COPY of the block functions in tellonce/src/sync.js (the CLI): START, END, NOTE, CURSOR_FRONT,
// block(), upsertBlock() and cursorFile(). The rest of sync.js needs Node (files, locks, backups).
// The only change: upsertBlock() does not check for damaged markers, because the demo files never
// have any. Copy again whenever these change in the CLI.

export const START = "<!-- tellonce:start -->";
export const END = "<!-- tellonce:end -->";
const NOTE =
	"<!-- Managed by Tell Once. Edit ~/.tellonce/context.md and run `tellonce sync`. Changes made here are overwritten. -->";
const CURSOR_FRONT =
	"---\ndescription: Personal context from Tell Once (who I am, my rules, projects, decisions)\nalwaysApply: true\n---\n";

export function block(body) {
	return `${START}\n${NOTE}\n\n${body.trim()}\n\n${END}`;
}

/** Insert or replace the managed block in an existing file's text. */
export function upsertBlock(existing, body) {
	const b = block(body);
	if (existing == null || !existing.trim()) return `${b}\n`;
	if (existing.includes(START) && existing.includes(END)) {
		const s = existing.indexOf(START);
		const e = existing.indexOf(END) + END.length;
		return existing.slice(0, s) + b + existing.slice(e);
	}
	// new block goes first; the user's own content stays below it
	return `${b}\n\n${existing.replace(/^(\n)+/, "")}`;
}

export function cursorFile(body) {
	return `${CURSOR_FRONT}\n${block(body)}\n`;
}
