"use client";

import { useQuery } from "@apollo/client/react";
import type { TypedDocumentNode } from "@apollo/client";
import { ArrowDown, ArrowUp, Check, Copy, Download, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DateRangeInputs, useDateRange } from "@/components/date-range";
import { ErrorText } from "@/components/error-text";
import { errorCode } from "@/components/query-error";
import { Button } from "@/components/ui/button";
import { FormattedScheduleDocument, RawScheduleDocument } from "@/lib/graphql/generated";
import { explain } from "@/lib/problem";
import { Input } from "@/components/ui/input";
import { cell, columns, filterRows, nextSort, sortRows, toCsv, type Sort } from "@/lib/table";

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
			<Result key={tab} document={current.document} field={current.field} range={range} name={`${current.key}-schedule-${range.from}_${range.to}`} />
		</div>
	);
}

function Result({ document, field, range, name }: { document: TypedDocumentNode<Record<string, unknown>, { startDate: string; endDate: string }>; field: string; range: ReturnType<typeof useDateRange>; name: string }) {
	const [filter, setFilter] = useState("");
	const [sort, setSort] = useState<Sort>(null);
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
	const all = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
	const rows = sortRows(filterRows(all, filter), sort); // what the table shows is what is copied and downloaded
	return (
		<div className="space-y-4">
			<div className="flex items-center gap-3 text-sm">
				<span className="text-muted-foreground">{loading ? "Asking AH…" : `${rows.length === all.length ? rows.length : `${rows.length} of ${all.length}`} shift${all.length === 1 ? "" : "s"}`}</span>
				<Button variant="outline" size="sm" disabled={loading} onClick={() => refetch()}>
					<RefreshCw /> Refresh
				</Button>
				{all.length > 0 && (
					<>
						<Input className="w-48" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter…" aria-label="Filter" />
						<Button variant="outline" size="sm" onClick={() => download(`${name}.json`, "application/json", JSON.stringify(rows, null, 2))}>
							<Download /> JSON
						</Button>
						<Button variant="outline" size="sm" onClick={() => download(`${name}.csv`, "text/csv", toCsv(rows))}>
							<Download /> CSV
						</Button>
					</>
				)}
			</div>
			{all.length > 0 && rows.length === 0 && <p className="text-muted-foreground text-sm">No shift matches the filter.</p>}
			{rows.length > 0 && (
				<>
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b">
									{columns(rows).map((column) => (
										<th key={column} className="px-2 py-1 font-medium whitespace-nowrap" aria-sort={sort?.column === column ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}>
											<button className="inline-flex items-center gap-1" onClick={() => setSort(nextSort(sort, column))}>
												{column}
												{sort?.column === column && (sort.direction === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
											</button>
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

/** Saves text as a file, in the browser. */
function download(filename: string, type: string, content: string) {
	const url = URL.createObjectURL(new Blob([content], { type }));
	const link = Object.assign(document.createElement("a"), { href: url, download: filename });
	link.click();
	URL.revokeObjectURL(url);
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
