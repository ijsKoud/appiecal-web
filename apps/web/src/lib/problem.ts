/** What the user can do about a failed call. */
export type Fix = "entra" | "caldav" | "calendar";

/** Maps the `code` of a service problem (see the services' docs) to something a person can act on. */
export function explain(code: unknown, message: string): { message: string; fix?: Fix; fixLabel?: string } {
	switch (code) {
		case "entra-not-linked":
			return { message: "Your @AH account is not linked yet.", fix: "entra", fixLabel: "Link account" };
		case "entra-relink-required":
			return { message: "Your @AH login expired.", fix: "entra", fixLabel: "Log in again" };
		case "calendar-not-linked":
			return { message: "No calendar is linked yet.", fix: "caldav", fixLabel: "Link calendar" };
		case "calendar-not-ready":
			return { message: "Choose the calendar for your schedule first.", fix: "calendar", fixLabel: "Choose calendar" };
		case "calendar-rejected":
			return { message: "The calendar server refused the credentials or the event. Check them, or link the calendar again.", fix: "caldav", fixLabel: "Link again" };
		case "BAD_GATEWAY":
		case "UPSTREAM_UNAVAILABLE":
			return { message: "A service is not available right now. Try again in a minute." };
		default:
			return { message };
	}
}
