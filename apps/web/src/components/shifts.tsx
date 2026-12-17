"use client";

import { useQuery } from "@apollo/client/react";
import { useState } from "react";
import { QueryError } from "./query-error";
import { Input } from "./ui/input";
import { defaultRange, formatShiftTime, period, rangeError } from "@/lib/amsterdam";
import { ShiftsDocument } from "@/lib/graphql/generated";
import { useCanSync } from "@/lib/use-can-sync";

export function Shifts() {
	const { canSync } = useCanSync();
	const [initial] = useState(defaultRange);
	const [from, setFrom] = useState(initial[0]);
	const [to, setTo] = useState(initial[1]);
	const invalid = rangeError(from, to);
	const { data, error, loading, refetch } = useQuery(ShiftsDocument, { variables: period(from, to), skip: !canSync || invalid !== null });
	const shifts = [...(data?.shifts ?? [])].sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));

	return (
		<section className="space-y-3">
			<h2 className="text-xl font-semibold">Synced shifts</h2>
			{!canSync ? (
				<p className="text-muted-foreground text-sm">Link your @AH account and a calendar to see your shifts.</p>
			) : (
				<>
					<div className="flex flex-wrap items-center gap-2 text-sm">
						<Input type="date" className="w-auto" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From" />
						<span>to</span>
						<Input type="date" className="w-auto" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To" />
					</div>
					{invalid && <p className="text-destructive text-sm">{invalid}</p>}
					{error ? (
						<QueryError error={error} retry={() => refetch()} />
					) : (
						<ul className="divide-y text-sm">
							{shifts.map((shift) => (
								<li key={shift.id} className="flex justify-between gap-4 py-2">
									<span>
										{formatShiftTime(shift.startDate)} – {formatShiftTime(shift.endDate).slice(-5)}
									</span>
									<span className="text-muted-foreground">
										Store {shift.storeId}
										{shift.departments.length > 0 && ` · ${shift.departments.join(", ")}`}
									</span>
								</li>
							))}
							{!loading && !invalid && shifts.length === 0 && <li className="text-muted-foreground py-2">No shifts in this period.</li>}
						</ul>
					)}
				</>
			)}
		</section>
	);
}
