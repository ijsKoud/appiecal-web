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

/** Rows with some cell containing the text, case ignored. An empty text keeps all rows. */
export function filterRows(rows: Row[], text: string): Row[] {
	const needle = text.trim().toLowerCase();
	return needle ? rows.filter((row) => Object.values(row).some((value) => cell(value).toLowerCase().includes(needle))) : rows;
}

export type Sort = { column: string; direction: "asc" | "desc" } | null;

/** Clicking a column: ascending, then descending, then back to the order AH sent. */
export function nextSort(sort: Sort, column: string): Sort {
	if (sort?.column !== column) return { column, direction: "asc" };
	return sort.direction === "asc" ? { column, direction: "desc" } : null;
}

/** Numbers by value, everything else as text; empty cells last, in both directions. */
export function sortRows(rows: Row[], sort: Sort): Row[] {
	if (!sort) return rows;
	const sign = sort.direction === "asc" ? 1 : -1;
	return [...rows].sort((a, b) => {
		const [x, y] = [a[sort.column], b[sort.column]];
		const [xEmpty, yEmpty] = [cell(x) === "", cell(y) === ""];
		if (xEmpty || yEmpty) return Number(xEmpty) - Number(yEmpty);
		if (typeof x === "number" && typeof y === "number") return sign * (x - y);
		return sign * cell(x).localeCompare(cell(y), "en", { numeric: true });
	});
}

/** The rows as CSV (RFC 4180): a header line, quotes doubled, cells with commas, quotes or line breaks quoted. */
export function toCsv(rows: Row[]): string {
	const escape = (text: string) => (/[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);
	const header = columns(rows);
	return [header, ...rows.map((row) => header.map((column) => cell(row[column])))].map((line) => line.map(escape).join(",")).join("\r\n");
}
