"use client";

import { useQuery } from "@apollo/client/react";
import { rewriteBlocker, syncBlocker } from "./can-sync";
import { ActiveCalendarDocument, CalendarLinkedDocument, EntraLinkDocument } from "@/lib/graphql/generated";

/** What blocks syncing, if anything (see `can-sync.ts`), from the queries the cards already make. */
export function useCanSync() {
	const status = useQuery(EntraLinkDocument).data?.entraLink.status;
	const calendarLinked = useQuery(CalendarLinkedDocument).data?.calendarLinked ?? false;
	const calendarChosen = Boolean(useQuery(ActiveCalendarDocument, { skip: !calendarLinked }).data?.activeCalendar);
	const state = { status, calendarLinked, calendarChosen };
	return {
		syncBlocker: syncBlocker(state),
		rewriteBlocker: rewriteBlocker(state),
		/** Stored shifts can be shown once both accounts are linked, chosen calendar or not. */
		canShowShifts: calendarLinked && (status === "LINKED" || status === "DEGRADED")
	};
}
