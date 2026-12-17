/** The code in the URL of the empty page AH's login ends on (`http://localhost/?code=...`), or null. */
export function extractCode(url: string): string | null {
	try {
		return new URL(url.trim()).searchParams.get("code") || null;
	} catch {
		return null;
	}
}
