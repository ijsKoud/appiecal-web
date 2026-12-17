"use client";

import { useQuery } from "@apollo/client/react";
import { CalendarLinkedDocument, EntraLinkDocument } from "@/lib/graphql/generated";

/** Syncing needs a calendar and an @AH login that works; a `DEGRADED` login still does (it is retried by itself). */
export function useCanSync() {
	const status = useQuery(EntraLinkDocument).data?.entraLink.status;
	const calendarLinked = useQuery(CalendarLinkedDocument).data?.calendarLinked ?? false;
	return { calendarLinked, canSync: calendarLinked && (status === "LINKED" || status === "DEGRADED") };
}
