"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { QueryError } from "./query-error";
import { reportError } from "./report-error";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { EntraLinkDocument, UnlinkEntraDocument } from "@/lib/graphql/generated";
import type { Fix } from "@/lib/problem";

type Props = { onLink: () => void; onFix: (fix: Fix) => void };

export function EntraCard({ onLink, onFix }: Props) {
	const { data, error, refetch } = useQuery(EntraLinkDocument);
	const [unlink, { loading }] = useMutation(UnlinkEntraDocument, { refetchQueries: "active" });
	const [confirming, setConfirming] = useState(false);
	const link = data?.entraLink;

	return (
		<Card>
			<CardHeader>
				<CardTitle>@AH account</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3 text-sm">
				{error ? (
					<QueryError error={error} retry={() => refetch()} />
				) : (
					<>
						<p>
							{link?.status === "LINKED" && "Linked."}
							{link?.status === "NOT_LINKED" && "Not linked."}
							{link?.status === "NEEDS_RELINK" && "Your login expired. Log in again to keep syncing."}
							{link?.status === "DEGRADED" && "Linked, but renewing the login keeps failing. It is retried automatically."}
						</p>
						{link?.status === "DEGRADED" && link.lastError && <p className="text-muted-foreground">{link.lastError}</p>}
						<div className="flex gap-2">
							{(link?.status === "NOT_LINKED" || link?.status === "NEEDS_RELINK") && (
								<Button onClick={onLink}>{link.status === "NEEDS_RELINK" ? "Log in again" : "Link account"}</Button>
							)}
							{link && link.status !== "NOT_LINKED" && (
								<Button variant="outline" disabled={loading} onClick={() => setConfirming(true)}>
									Unlink
								</Button>
							)}
						</div>
					</>
				)}
			</CardContent>
			<ConfirmDialog
				open={confirming}
				onOpenChange={setConfirming}
				title="Unlink your @AH account?"
				description="Your schedule stops syncing until you link it again."
				action="Unlink"
				destructive
				onConfirm={() =>
					unlink().then(
						() => toast.success("@AH account unlinked"),
						(e) => reportError("Could not unlink", e, onFix)
					)
				}
			/>
		</Card>
	);
}
