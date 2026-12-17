"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { sessionTimeLeft, signOut } from "@/app/actions";
import { SESSION_CHANNEL, stageOf, type Stage } from "@/lib/session";

const TOAST = "session";

function warn(stage: "soon" | "last-minute") {
	toast.warning(stage === "soon" ? "Your session expires within 5 minutes" : "Your session expires within 1 minute", {
		id: TOAST,
		description: "Refresh it in a new window. This page stays as it is.",
		duration: Infinity,
		action: {
			label: "Refresh session",
			onClick: (event) => {
				event.preventDefault(); // keep the warning until the session really is refreshed
				window.open("/session/refresh", TOAST, "popup,width=500,height=700");
			}
		}
	});
}

/** Warns before the session expires and signs out once it has. Takes the time left when the page was rendered. */
export function SessionWatcher({ timeLeft }: { timeLeft: number }) {
	useEffect(() => {
		let deadline = Date.now() + timeLeft;
		let shown: Stage = "ok";
		let busy = false;

		// Another window may have refreshed the session, so ask the server before acting on the clock.
		async function sync() {
			const left = await sessionTimeLeft();
			deadline = left === null ? Infinity : Date.now() + left;
			if (stageOf(deadline - Date.now()) === "ok") toast.dismiss(TOAST);
			shown = "ok";
		}

		async function tick() {
			const stage = stageOf(deadline - Date.now());
			if (busy || stage === shown) return;
			if (stage === "expired") {
				busy = true;
				await sync();
				if (stageOf(deadline - Date.now()) === "expired") {
					toast.dismiss(TOAST);
					await signOut();
				}
				busy = false;
				return;
			}
			shown = stage;
			if (stage !== "ok") warn(stage);
		}

		const channel = new BroadcastChannel(SESSION_CHANNEL);
		channel.onmessage = () => sync().then(() => toast.success("Session refreshed"));
		tick();
		const interval = setInterval(tick, 1000);
		return () => {
			clearInterval(interval);
			channel.close();
		};
	}, [timeLeft]);

	return null;
}
