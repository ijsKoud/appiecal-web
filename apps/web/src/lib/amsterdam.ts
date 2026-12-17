const ZONE = "Europe/Amsterdam";
export const MAX_DAYS = 92; // what the schedule service accepts

/** Offset of Amsterdam from UTC at an instant, in minutes (+60 or +120). */
function offsetMinutes(instant: number): number {
	const name = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, timeZoneName: "longOffset" })
		.formatToParts(instant)
		.find((part) => part.type === "timeZoneName")!.value; // "GMT+02:00"
	const [, sign, hours, minutes] = /([+-])(\d\d):(\d\d)/.exec(name)!;
	return (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes));
}

/** `2026-12-14` to that day's midnight in Amsterdam, as the schedule service wants it: `2026-12-14T00:00:00+01:00`. */
export function amsterdamMidnight(day: string): string {
	const [year, month, date] = day.split("-").map(Number);
	const guess = Date.UTC(year, month - 1, date);
	const offset = offsetMinutes(guess - offsetMinutes(guess) * 60_000); // twice, so the days around a clock change are right
	const sign = offset < 0 ? "-" : "+";
	const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, "0");
	return `${day}T00:00:00${sign}${pad(offset / 60)}:${pad(offset % 60)}`;
}

export function addDays(day: string, days: number): string {
	const [year, month, date] = day.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10);
}

/** The sync window: this week from Monday and the three after it, as `[first day, last day]`. */
export function defaultRange(now = Date.now()): [string, string] {
	const today = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(now); // YYYY-MM-DD
	const weekday = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0 = Sunday
	const monday = addDays(today, -((weekday + 6) % 7));
	return [monday, addDays(monday, 27)];
}

/** Why a range cannot be asked for, or null. Both days are included. */
export function rangeError(from: string, to: string): string | null {
	if (!from || !to) return "Pick both dates.";
	const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000 + 1;
	if (days < 1) return "The end date is before the start date.";
	if (days > MAX_DAYS) return `Pick at most ${MAX_DAYS} days.`;
	return null;
}

/** The query variables for a range of days (both included). */
export const period = (from: string, to: string) => ({ startDate: amsterdamMidnight(from), endDate: amsterdamMidnight(addDays(to, 1)) });

export const formatShiftTime = (isoDateTime: string) =>
	new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
		new Date(isoDateTime)
	);
