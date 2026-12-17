"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { ErrorText } from "./error-text";
import { QueryError } from "./query-error";
import { reportError } from "./report-error";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ActiveCalendarDocument, CalendarLinkedDocument, CalendarsDocument, SetCalendarDocument, UnlinkCaldavDocument } from "@/lib/graphql/generated";
import type { Fix } from "@/lib/problem";

type Props = { onLink: () => void; onFix: (fix: Fix) => void };

export function CalendarCard({ onLink, onFix }: Props) {
	const linked = useQuery(CalendarLinkedDocument);
	const isLinked = linked.data?.calendarLinked ?? false;
	const calendars = useQuery(CalendarsDocument, { skip: !isLinked, notifyOnNetworkStatusChange: true });
	const active = useQuery(ActiveCalendarDocument, { skip: !isLinked });
	const [setCalendar, { loading: saving }] = useMutation(SetCalendarDocument, { refetchQueries: [ActiveCalendarDocument] });
	const [unlink, { loading: unlinking }] = useMutation(UnlinkCaldavDocument, { refetchQueries: "active" });
	const [confirming, setConfirming] = useState(false);

	return (
		<Card id="calendar-card">
			<CardHeader>
				<CardTitle>Calendar</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3 text-sm">
				{linked.error ? (
					<QueryError error={linked.error} retry={() => linked.refetch()} />
				) : !isLinked ? (
					<>
						<p>Not linked.</p>
						<Button onClick={onLink} disabled={linked.loading}>
							Link via CalDAV
						</Button>
					</>
				) : (
					<>
						<label className="block space-y-1">
							<span>Calendar for your schedule</span>
							<select
								className="border-input bg-background h-9 w-full rounded-lg border px-2"
								value={active.data?.activeCalendar ?? ""}
								disabled={saving || calendars.loading}
								onChange={(e) =>
									setCalendar({ variables: { href: e.target.value } }).then(
										() => toast.success("Calendar updated"),
										(error) => reportError("Could not set the calendar", error, onFix)
									)
								}
							>
								<option value="" disabled>
									Choose a calendar…
								</option>
								{calendars.data?.calendars.map((calendar) => (
									<option key={calendar.href} value={calendar.href}>
										{calendar.name}
									</option>
								))}
							</select>
						</label>
						{calendars.error && <ErrorText>{calendars.error.message}</ErrorText>}
						{calendars.data?.calendars.length === 0 && (
							<p className="text-muted-foreground">No calendar that accepts events was found. Create one in your calendar app, then reload the list.</p>
						)}
						<div className="flex flex-wrap gap-2">
							<Button variant="outline" disabled={calendars.loading} onClick={() => calendars.refetch()}>
								<RefreshCw /> Reload list
							</Button>
							<Button variant="outline" disabled={unlinking} onClick={() => setConfirming(true)}>
								Unlink
							</Button>
						</div>
					</>
				)}
			</CardContent>
			<ConfirmDialog
				open={confirming}
				onOpenChange={setConfirming}
				title="Unlink your calendar?"
				description="Your schedule stops syncing until you link a calendar again. Events already in it stay."
				action="Unlink"
				destructive
				onConfirm={() =>
					unlink().then(
						() => toast.success("Calendar unlinked"),
						(e) => reportError("Could not unlink", e, onFix)
					)
				}
			/>
		</Card>
	);
}
