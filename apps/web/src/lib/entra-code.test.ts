import assert from "node:assert/strict";
import { test } from "node:test";
import { extractCode } from "./entra-code.ts";

const CODE = "1.AXYAbc-def_ghi.JKLmno~pqr";

test("takes the code from the pasted address", () => {
	assert.equal(extractCode(" http://localhost/?code=abc.def&session_state=1 "), "abc.def");
	assert.equal(extractCode("http://localhost?code=abc"), "abc");
});

test("takes the code from an address that lost its start", () => {
	assert.equal(extractCode("localhost/?code=abc.def&session_state=1"), "abc.def");
	assert.equal(extractCode("?code=abc.def"), "abc.def");
	assert.equal(extractCode("code=abc.def&x=1"), "abc.def");
});

test("a bare code is taken as it is, apart from spaces", () => {
	assert.equal(extractCode(`  ${CODE}\n`), CODE);
});

test("anything else is not a code", () => {
	assert.equal(extractCode("http://localhost/"), null);
	assert.equal(extractCode("http://localhost/?error=access_denied"), null);
	assert.equal(extractCode("localhost"), null);
	assert.equal(extractCode("two words that are long enough"), null);
	assert.equal(extractCode(""), null);
});
