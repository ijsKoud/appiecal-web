"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarCard } from "@/components/calendar-card";
import { CaldavDialog } from "@/components/caldav-dialog";
import { EntraCard } from "@/components/entra-card";
import { EntraLinkDialog } from "@/components/entra-link-dialog";
import { Shifts } from "@/components/shifts";
import { SyncCard } from "@/components/sync-card";
import type { Fix } from "@/lib/problem";

export function Home({ googleResult }: { googleResult?: string }) {
	// Back from Google: say how it went, and drop `?google=` so a reload does not repeat it.
	useEffect(() => {
		if (!googleResult) return;
		if (googleResult === "linked") toast.success("Google Calendar linked", { description: "Now choose the calendar for your schedule." });
		else toast.error("Could not link Google Calendar", { description: "Try again. If it keeps failing, Google may not be set up on this server." });
		window.history.replaceState(null, "", "/");
	}, [googleResult]);

	const [dialog, setDialog] = useState<"entra" | "caldav">();
	const onFix = (fix: Fix) => (fix === "calendar" ? document.getElementById("calendar-card")?.scrollIntoView({ behavior: "smooth" }) : setDialog(fix));

	return (
		<div className="space-y-8">
			<div className="grid gap-4 sm:grid-cols-3">
				<EntraCard onLink={() => setDialog("entra")} onFix={onFix} />
				<CalendarCard onLink={() => setDialog("caldav")} onFix={onFix} />
				<SyncCard onFix={onFix} />
			</div>
			<Shifts />
			<EntraLinkDialog open={dialog === "entra"} onOpenChange={(open) => !open && setDialog(undefined)} />
			<CaldavDialog open={dialog === "caldav"} onOpenChange={(open) => !open && setDialog(undefined)} />
		</div>
	);
}
