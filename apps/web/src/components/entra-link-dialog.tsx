"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorText } from "./error-text";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Spinner } from "./ui/spinner";
import { extractCode } from "@/lib/entra-code";
import { EntraLoginUrlDocument, LinkEntraDocument } from "@/lib/graphql/generated";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function EntraLinkDialog({ open, onOpenChange }: Props) {
	const login = useQuery(EntraLoginUrlDocument, { skip: !open, fetchPolicy: "network-only" });
	const [link, { loading }] = useMutation(LinkEntraDocument, { refetchQueries: "active" });
	const [url, setUrl] = useState("");
	const [error, setError] = useState<string>();

	async function submit(event: React.FormEvent) {
		event.preventDefault();
		const code = extractCode(url);
		if (!code) return setError("No code found. Copy the whole address of the empty page, or the code from it.");
		try {
			await link({ variables: { code } });
			setUrl("");
			setError(undefined);
			onOpenChange(false);
			toast.success("@AH account linked");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Linking failed");
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<form onSubmit={submit} className="space-y-4">
					<DialogHeader>
						<DialogTitle>Link your @AH account</DialogTitle>
						<DialogDescription>Log in at @AH, then paste the address of the page you end up on, or just the code from it.</DialogDescription>
					</DialogHeader>
					<div className="space-y-2">
						<Label>1. Log in at @AH</Label>
						<p className="text-muted-foreground text-sm">Come back when you reach an empty page.</p>
						<Button type="button" variant="secondary" disabled={!login.data} onClick={() => window.open(login.data!.entraLoginUrl, "_blank", "noopener")}>
							Log in at @AH
						</Button>
						{login.error && <ErrorText>{login.error.message}</ErrorText>}
					</div>
					<div className="space-y-2">
						<Label htmlFor="entra-url">2. Paste the address or the code</Label>
						<p className="text-muted-foreground text-sm">The empty page does not load. Copy its address and paste it here. Pasting only the code after <code>code=</code> works too.</p>
						<Input id="entra-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="http://localhost/?code=… or only the code" />
						<ErrorText>{error}</ErrorText>
					</div>
					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={!url || loading}>
							{loading && <Spinner />} Link my @AH account
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
