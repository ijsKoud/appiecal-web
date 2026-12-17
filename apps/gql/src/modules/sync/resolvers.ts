import { api } from "../../clients/api.ts";
import type { Resolvers } from "../../generated/types.ts";
import type { components } from "../../types/sync.ts";

type SyncResult = components["schemas"]["UserSyncResponse"];

export const resolvers: Resolvers = {
	Query: {
		automaticSync: async (_, __, { authorization }) =>
			(await api<components["schemas"]["AutomaticSyncResponse"]>(authorization, "SYNC", "/v1/sync/automatic")).enabled
	},
	Mutation: {
		setAutomaticSync: async (_, { enabled }, { authorization }) =>
			(await api<components["schemas"]["AutomaticSyncResponse"]>(authorization, "SYNC", "/v1/sync/automatic", { method: "PUT", body: { enabled } }))
				.enabled,
		syncNow: (_, __, { authorization }) => api<SyncResult>(authorization, "SYNC", "/v1/sync/manual", { method: "POST" }),
		rewriteCalendar: (_, __, { authorization }) => api<SyncResult>(authorization, "SYNC", "/v1/sync/force-calendar-sync", { method: "POST" })
	}
};
