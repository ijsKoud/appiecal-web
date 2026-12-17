import type { GraphQLError } from "graphql";
import { api } from "../../clients/api.ts";
import type { Resolvers } from "../../generated/types.ts";
import type { components } from "../../types/calendar.ts";

export const resolvers: Resolvers = {
	Query: {
		calendarLinked: async (_, __, { authorization }) =>
			(await api<string>(authorization, "CALENDAR", "/v1/credentials/status", { parseAs: "text" })).trim() === "linked",
		calendars: (_, __, { authorization }) => api<components["schemas"]["CalendarListEntryResponse"][]>(authorization, "CALENDAR", "/v1/calendar/list"),
		googleAuthorizeUrl: async (_, __, { authorization }) =>
			(await api<{ url: string }>(authorization, "CALENDAR", "/v1/credentials/google/authorize")).url,
		activeCalendar: async (_, __, { authorization }) => {
			try {
				return (await api<string>(authorization, "CALENDAR", "/v1/calendar/active", { parseAs: "text" })).trim() || null;
			} catch (error) {
				if ((error as GraphQLError).extensions?.code === "NOT_FOUND") return null; // no calendar chosen yet
				throw error;
			}
		}
	},
	Mutation: {
		completeGoogleLink: async (_, { code, state }, { authorization }) => {
			// The service answers with a redirect to its GOOGLE_RETURN_URL, `?google=linked` or `?google=error`.
			const location = await api<string | null>(authorization, "CALENDAR", "/v1/credentials/google/callback", { query: { code, state }, parseAs: "location" });
			return location !== null && new URL(location, "http://x").searchParams.get("google") === "linked";
		},
		linkCaldav: async (_, { baseUrl, authScope, authToken }, { authorization }) => {
			await api(authorization, "CALENDAR", "/v1/credentials/link", { body: { baseUrl, authScope, authToken } });
			return true;
		},
		unlinkCaldav: async (_, __, { authorization }) => {
			await api(authorization, "CALENDAR", "/v1/credentials/unlink", { method: "DELETE" });
			return true;
		},
		setCalendar: async (_, { href }, { authorization }) => {
			await api(authorization, "CALENDAR", "/v1/calendar/set", { method: "POST", query: { href } });
			return true;
		}
	}
};
