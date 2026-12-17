type Link = { status: "LINKED" | "NOT_LINKED" | "DEGRADED" | "NEEDS_RELINK"; lastError?: string | null; lastRefreshAt?: string | null };

export type Banner = { tone: "error" | "warning" | "info"; message: string; detail?: string; action?: "Log in again" | "Link account" };

const when = (instant: string) =>
	new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Amsterdam", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(instant));

/** What to tell the user about their @AH login, or null when all is well. Never dismissible: it goes away when the status does. */
export function bannerFor(link: Link | undefined): Banner | null {
	switch (link?.status) {
		case "NEEDS_RELINK":
			return { tone: "error", message: "Your @AH login expired. Log in again to keep your schedule syncing.", action: "Log in again" };
		case "DEGRADED":
			return {
				tone: "warning",
				message: "Renewing your @AH login is failing for now. Syncing keeps working, and it is retried automatically.",
				detail: [link.lastError, link.lastRefreshAt && `Last renewed ${when(link.lastRefreshAt)}`].filter(Boolean).join(" · ") || undefined
			};
		case "NOT_LINKED":
			return { tone: "info", message: "Your @AH account is not linked, so your schedule is not syncing.", action: "Link account" };
		default:
			return null;
	}
}
