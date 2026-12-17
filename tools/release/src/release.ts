// Decides which apps to release, and which version each one gets. Port of kotlin-monorepo-template's tools/release.
// Runs on plain Node (type stripping), so no install is needed: keep it free of dependencies and of TS-only syntax.

export type Commit = { subject: string; body: string; files: string[] };
export type Bump = "patch" | "minor" | "major";
/** A workspace package: `name` and `deps` are package names, `dir` is its folder. */
export type Project = { name: string; dir: string; deps: string[] };
export type Release = { service: string; project: string; previous: string | null; version: string; tag: string; bump: Bump };

const HEADER = /^(\w+)(\([^)]*\))?(!)?: \S.*/;
const ORDER: Bump[] = ["patch", "minor", "major"];
/** Files that affect every project. */
const GLOBAL_FILES = ["package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "tsconfig.base.json", "Dockerfile"];
export const FIRST_VERSION = "0.1.0";

export const isConventional = (title: string) => HEADER.test(title.trim());

/** A conventional-commit breaking change: `type!:` or a `BREAKING CHANGE:` footer. */
const isBreaking = (c: Commit) => HEADER.exec(c.subject.trim())?.[3] === "!" || /^BREAKING[ -]CHANGE:/m.test(c.body);

export function compareVersions(a: string, b: string): number {
	const [x, y] = [a, b].map((v) => v.split(".").map(Number));
	return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

export function bumpVersion(version: string, bump: Bump): string {
	const [major, minor, patch] = version.split(".").map(Number);
	if (bump === "major") return `${major + 1}.0.0`;
	if (bump === "minor") return `${major}.${minor + 1}.0`;
	return `${major}.${minor}.${patch + 1}`;
}

export const serviceName = (p: Project) => p.dir.slice(p.dir.lastIndexOf("/") + 1);
export const services = (projects: Project[]) =>
	projects.filter((p) => p.dir.startsWith("apps/")).sort((a, b) => a.dir.localeCompare(b.dir));

export function transitiveDeps(projects: Project[], name: string): Set<string> {
	const byName = new Map(projects.map((p) => [p.name, p]));
	const seen = new Set<string>();
	const queue = [...(byName.get(name)?.deps ?? [])];
	while (queue.length > 0) {
		const next = queue.shift()!;
		if (seen.has(next) || !byName.has(next)) continue;
		seen.add(next);
		queue.push(...byName.get(next)!.deps);
	}
	return seen;
}

/** The project owning `file`: the one with the longest matching directory. */
export const owner = (projects: Project[], file: string) =>
	projects.filter((p) => file.startsWith(`${p.dir}/`)).sort((a, b) => b.dir.length - a.dir.length)[0];

/** Projects that must be rebuilt for `files`: the owners plus everything depending on them (all, for global files). */
export function affected(projects: Project[], files: string[]): string[] {
	const changed = new Set(files.map((f) => owner(projects, f)?.name));
	const all = files.some((f) => GLOBAL_FILES.includes(f));
	return projects
		.map((p) => p.name)
		.filter((name) => all || changed.has(name) || [...transitiveDeps(projects, name)].some((d) => changed.has(d)))
		.sort();
}

/** The bump `commits` imply for `service`, or null when none of them touch it or its dependencies. */
export function bumpFor(projects: Project[], service: Project, commits: Commit[]): Bump | null {
	const deps = transitiveDeps(projects, service.name);
	let highest = -1;
	for (const c of commits) {
		const owners = c.files.map((f) => owner(projects, f)?.name);
		let bump: Bump | null = null;
		// Own commit: feat is minor, breaking is major, everything else a patch.
		if (owners.includes(service.name)) bump = isBreaking(c) ? "major" : HEADER.exec(c.subject.trim())?.[1].toLowerCase() === "feat" ? "minor" : "patch";
		// A dependency or global file: a break is a minor, everything else a patch.
		else if (c.files.some((f) => GLOBAL_FILES.includes(f)) || owners.some((o) => o !== undefined && deps.has(o)))
			bump = isBreaking(c) ? "minor" : "patch";
		if (bump) highest = Math.max(highest, ORDER.indexOf(bump));
	}
	return ORDER[highest] ?? null;
}

/**
 * One release per affected app. `previous` and `commitsSince` are looked up per app
 * (its last tag and the commits after it), so a missed run is caught up by the next one.
 */
export function plan(
	projects: Project[],
	previous: (service: string) => string | null,
	commitsSince: (service: string) => Commit[]
): Release[] {
	return services(projects).flatMap((p) => {
		const service = serviceName(p);
		const bump = bumpFor(projects, p, commitsSince(service));
		if (!bump) return [];
		const prev = previous(service);
		const version = prev ? bumpVersion(prev, bump) : FIRST_VERSION;
		return [{ service, project: p.name, previous: prev, version, tag: `${service}/v${version}`, bump }];
	});
}

export function markdown(releases: Release[], preview: boolean): string {
	const head = preview ? "### Release preview\nIf merged as titled, this PR would release:" : "### Release plan";
	if (releases.length === 0) return `${head}\n\nNothing: no app is affected.`;
	const rows = releases.map((r) => `| \`${r.service}\` | ${r.bump} | ${r.previous ?? "new"} → **${r.version}** |`);
	return `${head}\n\n| App | Bump | Version |\n|---|---|---|\n${rows.join("\n")}`;
}

/** Covered and total items (lines or branches) of one project. */
export type Counter = { covered: number; total: number };
/** `line` is null when the project was built but wrote no report (no tests); `branch` is null when the code has no branches. */
export type ProjectCoverage = { project: string; ran: boolean; line: Counter | null; branch: Counter | null };
/** The percentages a project must reach; 0 means "only report". */
export type Minimums = { line: number; branch: number };

export const percent = (c: Counter) => (c.total === 0 ? 100 : (100 * c.covered) / c.total);
const show = (c: Counter) => `${percent(c).toFixed(1)}% (${c.covered}/${c.total})`;

/** Sums the totals of an lcov report (LF/LH are lines found/hit, BRF/BRH branches found/hit). */
export function parseLcov(lcov: string): { line: Counter; branch: Counter | null } {
	const sum = (found: string, hit: string): Counter => {
		const total = (key: string) => [...lcov.matchAll(new RegExp(`^${key}:(\\d+)`, "gm"))].reduce((n, m) => n + Number(m[1]), 0);
		return { covered: total(hit), total: total(found) };
	};
	const branch = sum("BRF", "BRH");
	return { line: sum("LF", "LH"), branch: branch.total === 0 ? null : branch };
}

/** Whether `c` reaches `min`. Projects that were not built are not judged; no report counts as 0%. */
export function meetsMinimums(c: ProjectCoverage, min: Minimums): boolean {
	if (!c.ran) return true;
	return (c.line ? percent(c.line) : 0) >= min.line && (c.branch === null || percent(c.branch) >= min.branch);
}

export function coverageMarkdown(rows: ProjectCoverage[], min: Minimums, testsPassed: boolean): string {
	const any = min.line > 0 || min.branch > 0;
	const cell = (c: ProjectCoverage, counter: Counter | null) => (!c.ran ? "not run" : c.line === null ? "no tests" : counter ? show(counter) : "–");
	const header = any ? "| Project | Lines | Branches | Minimum |\n|---|---|---|---|" : "| Project | Lines | Branches |\n|---|---|---|";
	const table = [...rows]
		.sort((a, b) => a.project.localeCompare(b.project))
		.map((c) => `| \`${c.project}\` | ${cell(c, c.line)} | ${cell(c, c.branch)} |${!any || !c.ran ? "" : meetsMinimums(c, min) ? " ✅ |" : " ❌ |"}`)
		.join("\n");
	const notes = [
		testsPassed ? null : "⚠️ Some tests failed, so this coverage is incomplete.",
		any ? `Minimum per project: ${min.line}% of lines, ${min.branch}% of branches (\`.github/pr-checks.yaml\`).` : null
	].filter((n) => n !== null);
	return ["### Coverage", `${header}\n${table}`, ...notes].join("\n\n");
}
