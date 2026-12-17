import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { affected, compareVersions, coverageMarkdown, isConventional, markdown, meetsMinimums, parseLcov, plan, type Commit, type Project } from "./release.ts";

const USAGE = `usage (from the repository root):
  release check-title <title>
  release affected --base REF                      package names to check, one per line
  release plan [--format json|markdown] [--pr-title T --pr-base REF]
  release coverage --base REF [--min-line N] [--min-branch N] [--tests-passed true|false]
                                                   Markdown coverage table for the PR comment; exits 2 when a minimum is missed`;

/** Exit code of \`coverage\` when a project is below a minimum, so callers can tell it from a crash (1). */
const EXIT_MINIMUM_MISSED = 2;

function fail(message: string): never {
	console.error(message);
	process.exit(1);
}

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const lines = (text: string) => text.split("\n").filter((l) => l.trim() !== "");

function workspace(): Project[] {
	return ["apps", "packages", "tools"]
		.filter((root) => existsSync(root))
		.flatMap((root) => readdirSync(root).map((name) => `${root}/${name}`))
		.filter((dir) => existsSync(`${dir}/package.json`))
		.map((dir) => {
			const pkg = JSON.parse(readFileSync(`${dir}/package.json`, "utf8"));
			return { name: pkg.name, dir, deps: Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }) };
		});
}

function lastVersion(service: string): string | null {
	const versions = lines(git("tag", "--list", `${service}/v*`))
		.map((tag) => tag.slice(`${service}/v`.length))
		.filter((v) => /^\d+\.\d+\.\d+$/.test(v))
		.sort(compareVersions);
	return versions.at(-1) ?? null;
}

/** Commits in `range` (a git revision range) with the files each touched. Merge commits are skipped. */
const commitsIn = (range: string): Commit[] =>
	git("log", "--no-merges", "--no-renames", "--name-only", "--format=%x1e%s%x1f%b%x1f", range)
		.split("\x1e")
		.filter((chunk) => chunk.trim() !== "")
		.map((chunk) => {
			const [subject, body, files] = chunk.split("\x1f");
			return { subject, body, files: lines(files) };
		});

const changedFiles = (base: string) => lines(git("diff", "--name-only", "--no-renames", `${base}...HEAD`));

const [command, ...rest] = process.argv.slice(2);
const option = (name: string) => {
	const i = rest.indexOf(`--${name}`);
	return i < 0 ? undefined : rest[i + 1];
};

if (command === "check-title") {
	const title = rest[0] ?? fail(USAGE);
	if (!isConventional(title))
		fail(`PR title must follow Conventional Commits, e.g. 'feat(hello): add page' or 'fix!: drop old field'. Got: ${title}`);
} else if (command === "affected") {
	for (const name of affected(workspace(), changedFiles(option("base") ?? fail(USAGE)))) console.log(name);
} else if (command === "plan") {
	const title = option("pr-title");
	const base = option("pr-base");
	const pr = title && base ? { subject: title, body: "", files: changedFiles(base) } : null;
	const releases = plan(workspace(), lastVersion, (service) => {
		const last = lastVersion(service);
		// In PR mode the real history ends at the base branch; the PR itself is appended as one squashed commit.
		const head = base ?? "HEAD";
		return [...commitsIn(last ? `${service}/v${last}..${head}` : head), ...(pr ? [pr] : [])];
	});
	console.log(option("format") === "markdown" ? markdown(releases, pr !== null) : JSON.stringify({ releases }));
} else if (command === "coverage") {
	const built = new Set(affected(workspace(), changedFiles(option("base") ?? fail(USAGE))));
	const min = { line: Number(option("min-line") ?? 0), branch: Number(option("min-branch") ?? 0) };
	// A project's test script writes coverage/lcov.info (see tools/release/package.json); no file means no tests ran.
	const rows = workspace().map((p) => {
		const file = `${p.dir}/coverage/lcov.info`;
		const report = built.has(p.name) && existsSync(file) ? parseLcov(readFileSync(file, "utf8")) : null;
		return { project: p.name, ran: built.has(p.name), line: report?.line ?? null, branch: report?.branch ?? null };
	});
	console.log(coverageMarkdown(rows, min, option("tests-passed") !== "false"));
	if (!rows.every((r) => meetsMinimums(r, min))) process.exit(EXIT_MINIMUM_MISSED);
} else fail(USAGE);
