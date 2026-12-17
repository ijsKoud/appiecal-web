import assert from "node:assert/strict";
import { test } from "node:test";
import { cell, columns } from "./table.ts";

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
