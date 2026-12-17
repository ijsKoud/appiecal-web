import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import type { GraphQLError } from "graphql";
import { api, toError } from "./api.ts";

test("a problem's code wins over the status, and its detail is kept", () => {
	const error = toError(409, { code: "entra-relink-required", detail: "Log in to AH again" });
	assert.equal(error.extensions.code, "entra-relink-required");
	assert.equal(error.message, "Log in to AH again");
	assert.equal(error.extensions.upstreamStatus, 409);
});

test("without a code the status decides", () => {
	assert.equal(toError(404, null).extensions.code, "NOT_FOUND");
	assert.equal(toError(502, {}).extensions.code, "BAD_GATEWAY");
	assert.equal(toError(503, "oops").message, "The service answered 503");
	assert.equal(toError(500, null).extensions.code, "INTERNAL_SERVER_ERROR");
	assert.equal(toError(401, { code: "x" }).extensions.code, "UNAUTHENTICATED");
});

test("no token and an unreachable service become clear errors", async () => {
	await assert.rejects(api("", "IDP", "/v1/entra/status"), (e: GraphQLError) => e.extensions.code === "UNAUTHENTICATED");
	process.env.IDP_URL = "http://127.0.0.1:1";
	await assert.rejects(api("Bearer x", "IDP", "/v1/entra/status"), (e: GraphQLError) => e.extensions.code === "UPSTREAM_UNAVAILABLE");
});

test("a redirect is not followed when only its target is wanted", async () => {
	const server = createServer((req, res) => {
		if (req.url?.startsWith("/linked")) res.writeHead(302, { location: "https://web.example/?google=linked" }).end();
		else res.writeHead(409, { "content-type": "application/problem+json" }).end(JSON.stringify({ code: "calendar-not-ready" }));
	}).listen(0, "127.0.0.1");
	await new Promise((resolve) => server.once("listening", resolve));
	process.env.CALENDAR_URL = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
	try {
		assert.equal(await api("Bearer x", "CALENDAR", "/linked", { parseAs: "location" }), "https://web.example/?google=linked");
		await assert.rejects(api("Bearer x", "CALENDAR", "/other", { parseAs: "location" }), (e: GraphQLError) => e.extensions.code === "calendar-not-ready");
	} finally {
		server.close();
	}
});
