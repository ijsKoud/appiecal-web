import assert from "node:assert/strict";
import { test } from "node:test";
import { credentials, type CaldavForm } from "./caldav.ts";

const form: CaldavForm = { baseUrl: " https://dav.example/ ", username: "me@example.com ", password: " abcd-efgh", authScope: "Bearer ", authToken: " t " };

test("iCloud has a fixed address and Basic credentials from the Apple ID and the app password", () => {
	assert.deepEqual(credentials("icloud", form), {
		baseUrl: "https://caldav.icloud.com",
		authScope: "Basic",
		authToken: Buffer.from("me@example.com:abcd-efgh").toString("base64")
	});
});

test("another server takes its own address", () => {
	assert.equal(credentials("password", form).baseUrl, "https://dav.example/");
	assert.equal(credentials("fastmail", form).baseUrl, "https://caldav.fastmail.com");
});

test("a token goes through as typed, apart from spaces", () => {
	assert.deepEqual(credentials("token", form), { baseUrl: "https://dav.example/", authScope: "Bearer", authToken: "t" });
});

test("non-ASCII passwords survive the base64", () => {
	const token = credentials("password", { ...form, username: "a", password: "é€" }).authToken;
	assert.equal(Buffer.from(token, "base64").toString("utf8"), "a:é€");
});
