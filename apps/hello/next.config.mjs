import path from "node:path";

/** @type {import("next").NextConfig} */
const config = {
	output: "standalone",
	// The workspace root, so the standalone output includes the shared packages.
	outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
	transpilePackages: ["@repo/auth", "@repo/ui"],
	poweredByHeader: false,
	// Stops `next dev` from writing AGENTS.md files into the repo.
	agentRules: false,
	experimental: { agentUpgrade: false }
};

export default config;
