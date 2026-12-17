import type { Resolvers } from "../../generated/types.ts";

export const resolvers: Resolvers = {
	Query: { version: () => process.env.APP_VERSION ?? "dev" }
};
