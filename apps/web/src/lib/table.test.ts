import assert from "node:assert/strict";
import { test } from "node:test";
import { cell, columns, filterRows, nextSort, sortRows, toCsv } from "./table.ts";

test("columns are the keys of all rows, in order of appearance", () => {
	assert.deepEqual(columns([{ a: 1, b: 2 }, { b: 3, c: 4 }]), ["a", "b", "c"]);
	assert.deepEqual(columns([]), []);
});

test("cells show values as text and nested values as JSON", () => {
	assert.equal(cell("x"), "x");
	assert.equal(cell(0), "0");
	assert.equal(cell(false), "false");
	assert.equal(cell(null), "");
	assert.equal(cell(["a", "b"]), '["a","b"]');
	assert.equal(cell({ a: 1 }), '{"a":1}');
});

const rows = [
	{ storeId: "12", minutes: 480, teamNames: ["Kassa"] },
	{ storeId: "9", minutes: 60, teamNames: ["Vers", "Kassa"] },
	{ storeId: "100", minutes: null, teamNames: [] }
];

test("filtering looks in every cell, also nested ones, and ignores case", () => {
	assert.equal(filterRows(rows, "vers").length, 1);
	assert.equal(filterRows(rows, "KASSA").length, 2);
	assert.equal(filterRows(rows, "  ").length, 3);
	assert.equal(filterRows(rows, "nothing").length, 0);
});

test("clicking a column cycles ascending, descending, off", () => {
	const asc = nextSort(null, "minutes");
	assert.deepEqual(asc, { column: "minutes", direction: "asc" });
	assert.deepEqual(nextSort(asc, "minutes"), { column: "minutes", direction: "desc" });
	assert.equal(nextSort(nextSort(asc, "minutes"), "minutes"), null);
	assert.deepEqual(nextSort(asc, "storeId"), { column: "storeId", direction: "asc" });
});

test("sorting is numeric for numbers and for numbers in text, and keeps empty cells last", () => {
	assert.deepEqual(sortRows(rows, { column: "minutes", direction: "asc" }).map((r) => r.minutes), [60, 480, null]);
	assert.deepEqual(sortRows(rows, { column: "minutes", direction: "desc" }).map((r) => r.minutes), [480, 60, null]);
	assert.deepEqual(sortRows(rows, { column: "storeId", direction: "asc" }).map((r) => r.storeId), ["9", "12", "100"]);
	assert.equal(sortRows(rows, null), rows);
});

test("CSV quotes what needs it", () => {
	assert.equal(toCsv([{ a: 'say "hi"', b: "x,y", c: ["p", "q"] }]), 'a,b,c\r\n"say ""hi""","x,y","[""p"",""q""]"');
	assert.equal(toCsv([]), "");
});
