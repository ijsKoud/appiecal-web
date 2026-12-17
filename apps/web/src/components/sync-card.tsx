"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { QueryError } from "./query-error";
import { reportError } from "./report-error";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { useCanSync } from "@/lib/use-can-sync";
import {
	AutomaticSyncDocument,
	RewriteCalendarDocument,
	SetAutomaticSyncDocument,
	SyncNowDocument
} from "@/lib/graphql/generated";
import type { Fix } from "@/lib/problem";

export function SyncCard({ onFix }: { onFix: (fix: Fix) => void }) {
	const blocked = useCanSync();
	const automatic = useQuery(AutomaticSyncDocument);
	const [setAutomatic, { loading: switching }] = useMutation(SetAutomaticSyncDocument, { refetchQueries: [AutomaticSyncDocument] });
	const [syncNow, { loading: syncing }] = useMutation(SyncNowDocument, { refetchQueries: "active" });
	const [rewrite, { loading: rewriting }] = useMutation(RewriteCalendarDocument);
	const [asking, setAsking] = useState<"sync" | "rewrite">();

	const run = async (kind: "sync" | "rewrite") => {
		try {
			const result = kind === "sync" ? (await syncNow()).data?.syncNow : (await rewrite()).data?.rewriteCalendar;
			toast.success(kind === "sync" ? "Schedule synced" : "Calendar rewritten", {
				description: `${result?.written ?? 0} events written, ${result?.removed ?? 0} removed.`
			});
		} catch (error) {
			reportError(kind === "sync" ? "Sync failed" : "Rewriting the calendar failed", error, onFix);
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>Sync</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3 text-sm">
				{automatic.error ? (
					<QueryError error={automatic.error} retry={() => automatic.refetch()} />
				) : (
					<label className="flex items-center gap-2">
						<input
							type="checkbox"
							checked={automatic.data?.automaticSync ?? false}
							disabled={automatic.loading || switching}
							onChange={(e) =>
								setAutomatic({ variables: { enabled: e.target.checked } }).then(
									// the service's answer, not e.target: by now the controlled checkbox has been reset to the old value
									({ data }) => toast.success(`Automatic sync ${data?.setAutomaticSync ? "on" : "off"}`),
									(error) => reportError("Could not change automatic sync", error, onFix)
								)
							}
						/>
						Sync automatically
					</label>
				)}
				<div className="flex flex-wrap gap-2">
					<Button disabled={blocked.syncBlocker !== null || syncing} onClick={() => setAsking("sync")}>
						Sync now
					</Button>
					<Button variant="outline" disabled={blocked.rewriteBlocker !== null || rewriting} onClick={() => setAsking("rewrite")}>
						Rewrite calendar
					</Button>
				</div>
				{blocked.syncBlocker && <p className="text-muted-foreground">{blocked.syncBlocker}</p>}
			</CardContent>
			<ConfirmDialog
				open={asking !== undefined}
				onOpenChange={(open) => !open && setAsking(undefined)}
				title={asking === "rewrite" ? "Rewrite your calendar?" : "Sync now?"}
				description={
					asking === "rewrite"
						? "Writes the schedule from the last sync to your calendar again. @AH is not asked, so this works while your login does not."
						: "Fetches your schedule from @AH, for this week and the three after it, and updates your calendar."
				}
				action={asking === "rewrite" ? "Rewrite" : "Sync now"}
				onConfirm={() => asking && run(asking)}
			/>
		</Card>
	);
}
