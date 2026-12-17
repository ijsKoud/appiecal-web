const MIN_BARE_CODE = 20; // real codes are hundreds of characters; this only keeps `localhost` or a typo from passing for one

/** The code from what the user pasted: the address of the empty page AH's login ends on (`http://localhost/?code=...`), the part after its `?`, or the code itself. Null when there is none. */
export function extractCode(input: string): string | null {
	const text = input.trim();
	try {
		return new URL(text).searchParams.get("code") || null;
	} catch {
		// not a full address
	}
	if (text.includes("code=")) return new URLSearchParams(text.slice(text.indexOf("?") + 1)).get("code") || null;
	return text.length >= MIN_BARE_CODE && !/\s/.test(text) ? text : null;
}
