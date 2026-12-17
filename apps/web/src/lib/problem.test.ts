import assert from "node:assert/strict";
import { test } from "node:test";
import { explain } from "./problem.ts";

test("problems that the user can fix point at the fix", () => {
	assert.equal(explain("entra-relink-required", "x").fix, "entra");
	assert.equal(explain("entra-not-linked", "x").fix, "entra");
	assert.equal(explain("calendar-not-linked", "x").fix, "caldav");
	assert.equal(explain("calendar-rejected", "x").fix, "caldav");
	assert.equal(explain("calendar-not-ready", "x").fix, "calendar");
});

test("outages say to try again, anything else keeps its own message", () => {
	assert.equal(explain("UPSTREAM_UNAVAILABLE", "x").fix, undefined);
	assert.match(explain("BAD_GATEWAY", "x").message, /Try again/);
	assert.deepEqual(explain("INTERNAL_SERVER_ERROR", "boom"), { message: "boom" });
});
