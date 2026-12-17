import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, amsterdamMidnight, defaultRange, period, rangeError } from "./amsterdam.ts";

test("midnight carries the offset of that day, also around the clock changes", () => {
	assert.equal(amsterdamMidnight("2026-12-14"), "2026-12-14T00:00:00+01:00");
	assert.equal(amsterdamMidnight("2026-07-01"), "2026-07-01T00:00:00+02:00");
	assert.equal(amsterdamMidnight("2026-03-28"), "2026-03-28T00:00:00+01:00");
	assert.equal(amsterdamMidnight("2026-03-29"), "2026-03-29T00:00:00+01:00"); // the clock moves at 02:00, after midnight
	assert.equal(amsterdamMidnight("2026-03-30"), "2026-03-30T00:00:00+02:00");
	assert.equal(amsterdamMidnight("2026-10-25"), "2026-10-25T00:00:00+02:00");
	assert.equal(amsterdamMidnight("2026-10-26"), "2026-10-26T00:00:00+01:00");
});

test("a period covers both days", () => {
	assert.deepEqual(period("2026-12-14", "2026-12-14"), { startDate: "2026-12-14T00:00:00+01:00", endDate: "2026-12-15T00:00:00+01:00" });
	assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});

test("the default range is four weeks from this week's Monday", () => {
	assert.deepEqual(defaultRange(Date.parse("2026-12-17T10:00:00Z")), ["2026-12-14", "2027-01-10"]); // a Thursday
	assert.deepEqual(defaultRange(Date.parse("2026-12-20T23:30:00Z")), ["2026-12-21", "2027-01-17"]); // Sunday 23:30 UTC is Monday in Amsterdam
});

test("ranges are checked against the service's limit", () => {
	assert.equal(rangeError("2026-12-14", "2027-01-10"), null);
	assert.equal(rangeError("2026-01-01", "2026-04-02"), null); // 92 days
	assert.match(rangeError("2026-01-01", "2026-04-03")!, /at most 92/);
	assert.match(rangeError("2026-12-14", "2026-12-13")!, /before/);
	assert.match(rangeError("", "2026-12-13")!, /both/);
});
