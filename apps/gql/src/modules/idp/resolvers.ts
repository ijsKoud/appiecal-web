import { api } from "../../clients/api.ts";
import type { Resolvers } from "../../generated/types.ts";
import type { components } from "../../types/idp.ts";

export const resolvers: Resolvers = {
	Query: {
		entraLink: async (_, __, { authorization }) => {
			const link = await api<components["schemas"]["LinkStatusResponse"]>(authorization, "IDP", "/v1/entra/status");
			return { ...link, status: link.status.toUpperCase().replace("-", "_") as "LINKED" };
		},
		entraLoginUrl: (_, __, { authorization }) => api<string>(authorization, "IDP", "/v1/entra/start", { parseAs: "text" })
	},
	Mutation: {
		linkEntra: async (_, { code }, { authorization }) => {
			await api(authorization, "IDP", "/v1/entra/end", { method: "POST", query: { code } });
			return true;
		},
		unlinkEntra: async (_, __, { authorization }) => {
			await api(authorization, "IDP", "/v1/token/revoke-tokens", { method: "DELETE" });
			return true;
		}
	}
};
