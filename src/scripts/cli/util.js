// The three helpers check.js needs, copied from tellonce/src/util.js (the CLI).
// The rest of util.js uses the file system, so it is not copied. today() drops the TELLONCE_TODAY test override.

/** Rough token estimate (about 4 characters per token for English text). */
export function estimateTokens(text) {
	return Math.ceil(text.length / 4);
}

/** "Today" as a Date at local midnight. */
export function today() {
	const n = new Date();
	return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

export function isoDate(d) {
	const p = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
