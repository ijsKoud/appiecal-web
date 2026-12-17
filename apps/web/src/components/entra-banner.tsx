"use client";

import { useState } from "react";
import { EntraLinkDialog } from "./entra-link-dialog";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Button } from "./ui/button";
import { bannerFor } from "@/lib/banner";
import { useEntraStatus } from "@/lib/use-entra-status";
import { cn } from "@/lib/utils";

const TONES = {
	error: "border-destructive/50 bg-destructive/10 text-destructive",
	warning: "border-amber-500/50 bg-amber-500/10 text-amber-900 dark:text-amber-200",
	info: ""
};

/** Above every page: what is wrong with the @AH login, if anything. */
export function EntraBanner() {
	const banner = bannerFor(useEntraStatus());
	const [dialog, setDialog] = useState(false);
	if (!banner) return null;
	return (
		<>
			<Alert className={cn("mb-6 flex flex-wrap items-center gap-x-4 gap-y-2", TONES[banner.tone])}>
				<div className="min-w-0 flex-1">
					<AlertTitle>{banner.message}</AlertTitle>
					{banner.detail && <AlertDescription>{banner.detail}</AlertDescription>}
				</div>
				{banner.action && (
					<Button size="sm" variant={banner.tone === "error" ? "default" : "outline"} onClick={() => setDialog(true)}>
						{banner.action}
					</Button>
				)}
			</Alert>
			<EntraLinkDialog open={dialog} onOpenChange={setDialog} />
		</>
	);
}
