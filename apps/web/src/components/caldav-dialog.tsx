"use client";

import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorText } from "./error-text";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Spinner } from "./ui/spinner";
import { LinkCaldavDocument } from "@/lib/graphql/generated";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function CaldavDialog({ open, onOpenChange }: Props) {
	const [link, { loading }] = useMutation(LinkCaldavDocument, { refetchQueries: "active" });
	const [baseUrl, setBaseUrl] = useState("");
	const [authScope, setAuthScope] = useState("Basic");
	const [authToken, setAuthToken] = useState("");
	const [error, setError] = useState<string>();

	async function submit(event: React.FormEvent) {
		event.preventDefault();
		try {
			await link({ variables: { baseUrl: baseUrl.trim(), authScope: authScope.trim(), authToken: authToken.trim() } });
			setAuthToken("");
			setError(undefined);
			onOpenChange(false);
			toast.success("Calendar linked", { description: "Now choose the calendar for your schedule." });
		} catch (e) {
			setError(e instanceof Error ? e.message : "Linking failed");
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<form onSubmit={submit} className="space-y-4">
					<DialogHeader>
						<DialogTitle>Link your calendar</DialogTitle>
						<DialogDescription>Any CalDAV server works. The credentials are stored encrypted.</DialogDescription>
					</DialogHeader>
					<div className="space-y-2">
						<Label htmlFor="caldav-url">Server address</Label>
						<Input id="caldav-url" type="url" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://caldav.icloud.com" required />
					</div>
					<div className="space-y-2">
						<Label htmlFor="caldav-scope">Authorization scheme</Label>
						<Input id="caldav-scope" value={authScope} onChange={(e) => setAuthScope(e.target.value)} placeholder="Basic" required />
					</div>
					<div className="space-y-2">
						<Label htmlFor="caldav-token">Token</Label>
						<Input id="caldav-token" type="password" value={authToken} onChange={(e) => setAuthToken(e.target.value)} autoComplete="off" required />
					</div>
					<ErrorText>{error}</ErrorText>
					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={loading}>
							{loading && <Spinner />} Link my calendar
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
