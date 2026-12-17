"use client";

import { useQuery } from "@apollo/client/react";
import { QueryError } from "./query-error";
import { DateRangeInputs, useDateRange } from "./date-range";
import { formatShiftTime } from "@/lib/amsterdam";
import { ShiftsDocument } from "@/lib/graphql/generated";
import { useCanSync } from "@/lib/use-can-sync";

export function Shifts() {
	const { canShowShifts } = useCanSync();
	const range = useDateRange();
	const { data, error, loading, refetch } = useQuery(ShiftsDocument, { variables: range.variables, skip: !canShowShifts || range.invalid !== null });
	const shifts = [...(data?.shifts ?? [])].sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));

	return (
		<section className="space-y-3">
			<h2 className="text-xl font-semibold">Synced shifts</h2>
			{!canShowShifts ? (
				<p className="text-muted-foreground text-sm">Link your @AH account and a calendar to see your shifts.</p>
			) : (
				<>
					<DateRangeInputs range={range} />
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
							{!loading && !range.invalid && shifts.length === 0 && <li className="text-muted-foreground py-2">No shifts in this period.</li>}
						</ul>
					)}
				</>
			)}
		</section>
	);
}
