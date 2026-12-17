import { readFileSync } from "node:fs";
import { createApplication, createModule, gql } from "graphql-modules";
import { resolvers as base } from "./modules/base/resolvers.ts";
import { resolvers as calendar } from "./modules/calendar/resolvers.ts";
import { resolvers as idp } from "./modules/idp/resolvers.ts";
import { resolvers as schedule } from "./modules/schedule/resolvers.ts";
import { resolvers as sync } from "./modules/sync/resolvers.ts";

const feature = (id: string, resolvers: object) =>
	createModule({
		id,
		typeDefs: gql(readFileSync(new URL(`./modules/${id}/schema.graphql`, import.meta.url), "utf8")),
		resolvers: resolvers as never
	});

export const application = createApplication({ modules: [feature("base", base), feature("idp", idp), feature("schedule", schedule), feature("calendar", calendar), feature("sync", sync)] });
