type Row = Record<string, unknown>;

/** The keys of the rows, in the order they first appear. */
export function columns(rows: Row[]): string[] {
	return [...new Set(rows.flatMap((row) => Object.keys(row)))];
}

/** One table cell: text as it is, nested values as compact JSON. */
export function cell(value: unknown): string {
	if (value === null || value === undefined) return "";
	return typeof value === "object" ? JSON.stringify(value) : String(value);
}
