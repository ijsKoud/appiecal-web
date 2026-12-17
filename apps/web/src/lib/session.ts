export type Stage = "ok" | "soon" | "last-minute" | "expired";

export function stageOf(msLeft: number): Stage {
	if (msLeft <= 0) return "expired";
	if (msLeft <= 60_000) return "last-minute";
	return msLeft <= 5 * 60_000 ? "soon" : "ok";
}

/** The window that signs in again reports back on this channel. */
export const SESSION_CHANNEL = "appiecal-session";
