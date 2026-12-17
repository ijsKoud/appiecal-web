import assert from "node:assert/strict";
import { test } from "node:test";
import { extractCode } from "./entra-code.ts";

test("takes the code from the pasted address", () => {
	assert.equal(extractCode(" http://localhost/?code=abc.def&session_state=1 "), "abc.def");
	assert.equal(extractCode("http://localhost?code=abc"), "abc");
});

test("anything else is not a code", () => {
	assert.equal(extractCode("http://localhost/"), null);
	assert.equal(extractCode("abc"), null);
	assert.equal(extractCode(""), null);
});
