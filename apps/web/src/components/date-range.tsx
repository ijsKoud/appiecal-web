"use client";

import { useState } from "react";
import { Input } from "./ui/input";
import { defaultRange, period, rangeError } from "@/lib/amsterdam";

/** From and to day (both included), starting at this week and the three after it, and the query variables for them. */
export function useDateRange() {
	const [initial] = useState(defaultRange);
	const [from, setFrom] = useState(initial[0]);
	const [to, setTo] = useState(initial[1]);
	const invalid = rangeError(from, to);
	return { from, to, setFrom, setTo, invalid, variables: period(from, to) };
}

export function DateRangeInputs({ range }: { range: ReturnType<typeof useDateRange> }) {
	return (
		<div className="space-y-1">
			<div className="flex flex-wrap items-center gap-2 text-sm">
				<Input type="date" className="w-auto" value={range.from} onChange={(e) => range.setFrom(e.target.value)} aria-label="From" />
				<span>to</span>
				<Input type="date" className="w-auto" value={range.to} onChange={(e) => range.setTo(e.target.value)} aria-label="To" />
			</div>
			{range.invalid && <p className="text-destructive text-sm">{range.invalid}</p>}
		</div>
	);
}
