import assert from "node:assert/strict";
import { test } from "node:test";
import { affected, bumpFor, bumpVersion, compareVersions, coverageMarkdown, isConventional, meetsMinimums, owner, parseLcov, plan, type Commit, type Project } from "./release.ts";

// hello and other both use common; other also uses extra.
const project = (dir: string, ...deps: string[]): Project => ({ name: dir.split("/")[1], dir, deps });
const projects = [
	project("apps/hello", "common", "react"),
	project("apps/other", "common", "extra"),
	project("apps/solo"),
	project("packages/common"),
	project("packages/extra", "common"),
	project("tools/release")
];
const c = (subject: string, files: string[], body = ""): Commit => ({ subject, body, files });
const bump = (name: string, ...commits: Commit[]) => bumpFor(projects, projects.find((p) => p.name === name)!, commits);

test("conventional titles", () => {
	assert.ok(isConventional("feat(hello): add page"));
	assert.ok(isConventional("fix!: drop field"));
	assert.ok(!isConventional("added stuff"));
	assert.ok(!isConventional("feat: "));
});

test("own commits map type to bump, highest wins", () => {
	assert.equal(bump("hello", c("feat: x", ["apps/hello/a.ts"])), "minor");
	assert.equal(bump("hello", c("chore: x", ["apps/hello/a.ts"])), "patch");
	assert.equal(bump("hello", c("feat!: x", ["apps/hello/a.ts"])), "major");
	assert.equal(bump("hello", c("fix: x", ["apps/hello/a.ts"], "why\nBREAKING CHANGE: gone")), "major");
	assert.equal(bump("hello", c("fix: a", ["apps/hello/a.ts"]), c("feat: b", ["apps/hello/b.ts"])), "minor");
});

test("package changes are at most minor for dependents, also transitively", () => {
	assert.equal(bump("hello", c("feat: x", ["packages/common/a.ts"])), "patch");
	assert.equal(bump("hello", c("feat!: x", ["packages/common/a.ts"])), "minor");
	assert.equal(bump("other", c("fix: x", ["packages/extra/a.ts"])), "patch");
	assert.equal(bump("solo", c("feat: x", ["packages/common/a.ts"])), null);
	assert.equal(bump("hello", c("docs: x", ["README.md", "tools/release/a.ts", ".github/workflows/a.yaml"])), null);
});

test("global files bump every app", () => {
	assert.equal(bump("solo", c("feat: x", ["pnpm-lock.yaml"])), "patch");
	assert.equal(bump("solo", c("feat: x", ["apps/hello/package.json"])), null);
});

test("affected includes dependents", () => {
	assert.equal(owner(projects, "apps/hello-other/a.ts"), undefined);
	assert.deepEqual(affected(projects, ["packages/common/a.ts"]), ["common", "extra", "hello", "other"]);
	assert.equal(affected(projects, ["Dockerfile"]).length, projects.length);
});

test("plan computes versions", () => {
	const releases = plan(
		projects,
		(service) => (service === "hello" ? "1.2.3" : null),
		() => [c("feat: x", ["apps/hello/a.ts", "apps/solo/b.ts"])]
	);
	assert.deepEqual(releases.map((r) => r.tag), ["hello/v1.3.0", "solo/v0.1.0"]);
	assert.equal(bumpVersion("1.4.7", "major"), "2.0.0");
	assert.ok(compareVersions("0.10.0", "0.9.9") > 0);
});

test("coverage: parse lcov, render, minimums", () => {
	const { line, branch } = parseLcov("LF:10\nLH:8\nBRF:0\nBRH:0\nend_of_record\nLF:10\nLH:10\nend_of_record\n");
	assert.deepEqual(line, { covered: 18, total: 20 });
	assert.equal(branch, null);
	const rows = [
		{ project: "a", ran: true, line, branch },
		{ project: "b", ran: true, line: null, branch: null },
		{ project: "c", ran: false, line: null, branch: null }
	];
	assert.ok(meetsMinimums(rows[0], { line: 90, branch: 90 }));
	assert.ok(!meetsMinimums(rows[0], { line: 91, branch: 0 }));
	assert.ok(!meetsMinimums(rows[1], { line: 1, branch: 0 }));
	assert.ok(meetsMinimums(rows[2], { line: 100, branch: 0 }));
	const md = coverageMarkdown(rows, { line: 0, branch: 0 }, false);
	assert.match(md, /`a` \| 90\.0% \(18\/20\) \| – \|/);
	assert.match(md, /`b` \| no tests/);
	assert.match(md, /`c` \| not run/);
	assert.match(md, /tests failed/);
});
