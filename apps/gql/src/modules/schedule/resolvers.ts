import { api } from "../../clients/api.ts";
import type { Resolvers } from "../../generated/types.ts";
import type { components } from "../../types/schedule.ts";

export const resolvers: Resolvers = {
	Query: {
		shifts: async (_, { startDate, endDate }, { authorization }) => {
			const { shifts } = await api<components["schemas"]["ScheduleResponse"]>(authorization, "SCHEDULE", "/v1/schedule/me", {
				query: { "start-date": startDate, "end-date": endDate }
			});
			return shifts ?? [];
		},
		rawSchedule: (_, { startDate, endDate }, { authorization }) =>
			api(authorization, "SCHEDULE", "/v1/raw-request/raw-schedule", { method: "POST", query: { "start-date": startDate, "end-date": endDate } }),
		formattedSchedule: (_, { startDate, endDate }, { authorization }) =>
			api(authorization, "SCHEDULE", "/v1/raw-request/formatted-schedule", { method: "POST", query: { "start-date": startDate, "end-date": endDate } })
	}
};
