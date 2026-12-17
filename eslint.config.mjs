import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
	{ ignores: ["**/.next/**", "**/next-env.d.ts", "**/generated.ts", "**/generated/**"] },
	...next,
	...typescript,
	{ settings: { next: { rootDir: "apps/*/" }, react: { version: "19" } } }
];

export default config;
