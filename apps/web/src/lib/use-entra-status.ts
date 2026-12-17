"use client";

import { useQuery } from "@apollo/client/react";
import { useEffect } from "react";
import { EntraLinkDocument } from "@/lib/graphql/generated";

/** The @AH login status, fresh: every minute and whenever the tab gets focus again. */
export function useEntraStatus() {
	const { data, refetch } = useQuery(EntraLinkDocument, { pollInterval: 60_000 });
	useEffect(() => {
		const refresh = () => void refetch().catch(() => undefined);
		window.addEventListener("focus", refresh);
		return () => window.removeEventListener("focus", refresh);
	}, [refetch]);
	return data?.entraLink;
}
