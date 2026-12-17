"use client";

import { useEffect } from "react";
import { SESSION_CHANNEL } from "@/lib/session";

export function Refreshed() {
	useEffect(() => {
		const channel = new BroadcastChannel(SESSION_CHANNEL);
		channel.postMessage("refreshed");
		channel.close();
		window.close();
	}, []);
	return <p role="status">Your session is refreshed. You can close this window.</p>;
}
