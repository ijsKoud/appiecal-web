import assert from "node:assert/strict";
import { test } from "node:test";
import { rewriteBlocker, syncBlocker } from "./can-sync.ts";

const ok = { status: "LINKED", calendarLinked: true, calendarChosen: true } as const;

test("nothing blocks a linked login with a chosen calendar, also a degraded one", () => {
	assert.equal(syncBlocker(ok), null);
	assert.equal(syncBlocker({ ...ok, status: "DEGRADED" }), null);
	assert.equal(rewriteBlocker(ok), null);
});

test("the first thing missing is named", () => {
	assert.match(syncBlocker({ ...ok, status: "NOT_LINKED", calendarLinked: false })!, /@AH account/);
	assert.match(syncBlocker({ ...ok, status: "NEEDS_RELINK" })!, /again/);
	assert.match(syncBlocker({ ...ok, calendarLinked: false })!, /Link a calendar/);
	assert.match(syncBlocker({ ...ok, calendarChosen: false })!, /Choose/);
	assert.match(syncBlocker({ ...ok, status: undefined })!, /Checking/);
});

test("rewriting does not need the @AH login", () => {
	assert.equal(rewriteBlocker({ calendarLinked: true, calendarChosen: true }), null);
	assert.match(rewriteBlocker({ calendarLinked: true, calendarChosen: false })!, /Choose/);
});
