type Status = "LINKED" | "NOT_LINKED" | "DEGRADED" | "NEEDS_RELINK" | undefined;
type State = { status: Status; calendarLinked: boolean; calendarChosen: boolean };

/** Why the schedule cannot be written to the calendar, or null. Needs only the calendar: it writes what the last sync stored. */
export function rewriteBlocker({ calendarLinked, calendarChosen }: Pick<State, "calendarLinked" | "calendarChosen">): string | null {
	if (!calendarLinked) return "Link a calendar first.";
	if (!calendarChosen) return "Choose the calendar for your schedule first.";
	return null;
}

/** Why "Sync now" cannot work, or null. A `DEGRADED` login still works: it is retried by itself. */
export function syncBlocker(state: State): string | null {
	if (state.status === "NOT_LINKED") return "Link your @AH account first.";
	if (state.status === "NEEDS_RELINK") return "Log in to @AH again first.";
	if (state.status === undefined) return "Checking your accounts…";
	return rewriteBlocker(state);
}
