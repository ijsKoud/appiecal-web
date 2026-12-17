"use client";

import { useApolloClient, useMutation } from "@apollo/client/react";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorText } from "./error-text";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Spinner } from "./ui/spinner";
import { errorCode } from "./query-error";
import { credentials, PROVIDERS, type Provider } from "@/lib/caldav";
import { GoogleAuthorizeUrlDocument, LinkCaldavDocument } from "@/lib/graphql/generated";
import { explain } from "@/lib/problem";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function CaldavDialog({ open, onOpenChange }: Props) {
	const client = useApolloClient();
	const [link, { loading: linking }] = useMutation(LinkCaldavDocument, { refetchQueries: "active" });
	const [redirecting, setRedirecting] = useState(false);
	const loading = linking || redirecting;
	const [provider, setProvider] = useState<Provider>("icloud");
	const [form, setForm] = useState({ baseUrl: "", username: "", password: "", authScope: "Basic", authToken: "" });
	const [error, setError] = useState<string>();
	const preset = PROVIDERS[provider];
	const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value });

	async function submit(event: React.FormEvent) {
		event.preventDefault();
		try {
			if (preset.login === "oauth") {
				// Google brings the browser back to /api/google/callback, which finishes the link.
				setRedirecting(true);
				const { data } = await client.query({ query: GoogleAuthorizeUrlDocument, fetchPolicy: "network-only" });
				window.location.assign(data!.googleAuthorizeUrl);
				return;
			}
			await link({ variables: credentials(provider, form) });
			setForm({ ...form, password: "", authToken: "" });
			setError(undefined);
			onOpenChange(false);
			toast.success("Calendar linked", { description: "Now choose the calendar for your schedule." });
		} catch (e) {
			setRedirecting(false);
			setError(explain(errorCode(e), e instanceof Error ? e.message : "Linking failed").message);
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<form onSubmit={submit} className="space-y-4">
					<DialogHeader>
						<DialogTitle>Link your calendar</DialogTitle>
						<DialogDescription>Your schedule is written to a calendar of your choice. Credentials are stored encrypted.</DialogDescription>
					</DialogHeader>
					<div className="space-y-2">
						<Label htmlFor="caldav-provider">Calendar service</Label>
						<select
							id="caldav-provider"
							className="border-input bg-background h-9 w-full rounded-lg border px-2 text-sm"
							value={provider}
							onChange={(e) => setProvider(e.target.value as Provider)}
						>
							{Object.entries(PROVIDERS).map(([key, { label }]) => (
								<option key={key} value={key}>
									{label}
								</option>
							))}
						</select>
						{preset.help && (
							<p className="text-muted-foreground text-sm">
								{preset.help.text}{" "}
								{preset.help.href && (
									<a href={preset.help.href} target="_blank" rel="noopener noreferrer" className="underline">
										{preset.help.link}
									</a>
								)}
							</p>
						)}
					</div>
					{preset.login !== "oauth" && !preset.baseUrl && (
						<div className="space-y-2">
							<Label htmlFor="caldav-url">Server address</Label>
							<Input id="caldav-url" type="url" value={form.baseUrl} onChange={set("baseUrl")} placeholder="https://cloud.example.com/remote.php/dav" required />
						</div>
					)}
					{preset.login === "oauth" ? null : preset.login === "password" ? (
						<>
							<div className="space-y-2">
								<Label htmlFor="caldav-username">{preset.usernameLabel}</Label>
								<Input id="caldav-username" value={form.username} onChange={set("username")} autoComplete="off" required />
							</div>
							<div className="space-y-2">
								<Label htmlFor="caldav-password">{preset.passwordLabel}</Label>
								<Input id="caldav-password" type="password" value={form.password} onChange={set("password")} autoComplete="off" required />
							</div>
						</>
					) : (
						<>
							<div className="space-y-2">
								<Label htmlFor="caldav-scope">Authorization scheme</Label>
								<Input id="caldav-scope" value={form.authScope} onChange={set("authScope")} placeholder="Bearer" required />
							</div>
							<div className="space-y-2">
								<Label htmlFor="caldav-token">Token</Label>
								<Input id="caldav-token" type="password" value={form.authToken} onChange={set("authToken")} autoComplete="off" required />
							</div>
						</>
					)}
					<ErrorText>{error}</ErrorText>
					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={loading}>
							{loading && <Spinner />} {preset.login === "oauth" ? "Continue with Google" : "Link my calendar"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
