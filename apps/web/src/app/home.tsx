"use client";

import { useQuery } from "@apollo/client/react";
import { QueryError } from "@/components/query-error";
import { VersionDocument } from "@/lib/graphql/generated";

/** Skeleton page: proves the browser -> /api/gql -> apps/gql chain works. The features follow in the next PR. */
export function Home() {
	const { data, error, refetch } = useQuery(VersionDocument);
	if (error) return <QueryError error={error} retry={() => refetch()} />;
	return (
		<div className="space-y-2">
			<h1 className="text-2xl font-semibold">AppieCal</h1>
			<p className="text-muted-foreground text-sm">GraphQL service: {data?.version ?? "…"}</p>
		</div>
	);
}
