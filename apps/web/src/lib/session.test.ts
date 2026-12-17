import assert from "node:assert/strict";
import { test } from "node:test";
import { stageOf } from "./session.ts";

test("warns at five minutes and at one minute, then expires", () => {
	assert.equal(stageOf(300_001), "ok");
	assert.equal(stageOf(300_000), "soon");
	assert.equal(stageOf(60_000), "last-minute");
	assert.equal(stageOf(0), "expired");
});
