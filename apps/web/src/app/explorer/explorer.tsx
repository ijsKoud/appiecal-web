"use client";

import { useQuery } from "@apollo/client/react";
import type { TypedDocumentNode } from "@apollo/client";
import { Check, Copy, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DateRangeInputs, useDateRange } from "@/components/date-range";
import { ErrorText } from "@/components/error-text";
import { errorCode } from "@/components/query-error";
import { Button } from "@/components/ui/button";
import { FormattedScheduleDocument, RawScheduleDocument } from "@/lib/graphql/generated";
import { explain } from "@/lib/problem";
import { cell, columns } from "@/lib/table";

const TABS = [
	{ key: "raw", label: "Raw (AH)", help: "The shifts exactly as AH sends them.", document: RawScheduleDocument, field: "rawSchedule" },
	{ key: "formatted", label: "Formatted (sync)", help: "The shifts as the sync reads them: activities attached, departments mapped.", document: FormattedScheduleDocument, field: "formattedSchedule" }
] as const;

export function Explorer() {
	const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("raw");
	const range = useDateRange();
	const current = TABS.find((t) => t.key === tab)!;

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-semibold">Explorer</h1>
				<p className="text-muted-foreground text-sm">Look at what AH sends for your account. Read-only: nothing is stored or synced.</p>
			</div>
			<div className="flex gap-2" role="tablist">
				{TABS.map((t) => (
					<Button key={t.key} role="tab" aria-selected={t.key === tab} variant={t.key === tab ? "default" : "outline"} onClick={() => setTab(t.key)}>
						{t.label}
					</Button>
				))}
			</div>
			<p className="text-sm">{current.help}</p>
			<DateRangeInputs range={range} />
			{/* keyed, so each tab asks for its own data */}
			<Result key={tab} document={current.document} field={current.field} range={range} />
		</div>
	);
}

function Result({ document, field, range }: { document: TypedDocumentNode<Record<string, unknown>, { startDate: string; endDate: string }>; field: string; range: ReturnType<typeof useDateRange> }) {
	const { data, error, loading, refetch } = useQuery(document, { variables: range.variables, skip: range.invalid !== null, notifyOnNetworkStatusChange: true });
	if (range.invalid) return null;
	if (error) {
		const { message, fix } = explain(errorCode(error), error.message);
		return (
			<div className="space-y-3">
				<ErrorText>{message}</ErrorText>
				{fix && (
					<Button asChild variant="outline">
						<Link href="/">Go to AppieCal to fix it</Link>
					</Button>
				)}
			</div>
		);
	}
	const value = data?.[field];
	const rows = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
	return (
		<div className="space-y-4">
			<div className="flex items-center gap-3 text-sm">
				<span className="text-muted-foreground">{loading ? "Asking AH…" : `${rows.length} shift${rows.length === 1 ? "" : "s"}`}</span>
				<Button variant="outline" size="sm" disabled={loading} onClick={() => refetch()}>
					<RefreshCw /> Refresh
				</Button>
			</div>
			{rows.length > 0 && (
				<>
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b">
									{columns(rows).map((column) => (
										<th key={column} className="px-2 py-1 font-medium whitespace-nowrap">
											{column}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{rows.map((row, i) => (
									<tr key={i} className="border-b align-top">
										{columns(rows).map((column) => (
											<td key={column} className={`px-2 py-1 font-mono text-xs ${typeof row[column] === "object" ? "break-all" : "whitespace-nowrap"}`}>
												{cell(row[column])}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<JsonView value={rows} />
				</>
			)}
		</div>
	);
}

function JsonView({ value }: { value: unknown }) {
	const [copied, setCopied] = useState(false);
	const json = JSON.stringify(value, null, 2);
	return (
		<details className="rounded-lg border">
			<summary className="cursor-pointer px-3 py-2 text-sm font-medium">JSON</summary>
			<div className="relative border-t">
				<Button
					variant="outline"
					size="sm"
					className="absolute top-2 right-2"
					onClick={() =>
						navigator.clipboard.writeText(json).then(() => {
							setCopied(true);
							setTimeout(() => setCopied(false), 2000);
						})
					}
				>
					{copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
				</Button>
				<pre className="max-h-96 overflow-auto p-3 font-mono text-xs">{json}</pre>
			</div>
		</details>
	);
}
