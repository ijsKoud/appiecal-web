import assert from "node:assert/strict";
import { test } from "node:test";
import { bannerFor } from "./banner.ts";

test("all is well, or not known yet: no banner", () => {
	assert.equal(bannerFor({ status: "LINKED" }), null);
	assert.equal(bannerFor(undefined), null);
});

test("an expired login is an error with a way to log in again", () => {
	assert.deepEqual(bannerFor({ status: "NEEDS_RELINK" }), {
		tone: "error",
		message: "Your @AH login expired. Log in again to keep your schedule syncing.",
		action: "Log in again"
	});
});

test("a degraded login is a warning with the reason and no action", () => {
	const banner = bannerFor({ status: "DEGRADED", lastError: "Entra is down", lastRefreshAt: "2026-12-17T10:30:00Z" })!;
	assert.equal(banner.tone, "warning");
	assert.equal(banner.action, undefined);
	assert.match(banner.detail!, /^Entra is down · Last renewed 17 Dec, 11:30$/); // Amsterdam is an hour ahead in winter
});

test("a degraded login without details has no detail line", () => {
	assert.equal(bannerFor({ status: "DEGRADED" })!.detail, undefined);
});

test("not linked offers to link", () => {
	assert.deepEqual([bannerFor({ status: "NOT_LINKED" })!.tone, bannerFor({ status: "NOT_LINKED" })!.action], ["info", "Link account"]);
});
