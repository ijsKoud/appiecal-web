import { GraphQLError } from "graphql";

export type Service = "IDP" | "SCHEDULE" | "CALENDAR" | "SYNC";

const CODES: Record<number, string> = {
	400: "BAD_USER_INPUT",
	401: "UNAUTHENTICATED",
	403: "FORBIDDEN",
	404: "NOT_FOUND",
	502: "BAD_GATEWAY",
	503: "UPSTREAM_UNAVAILABLE"
};

const fail = (message: string, code: string, upstreamStatus?: number) =>
	new GraphQLError(message, { extensions: { code, upstreamStatus } });

/**
 * Turns an AppieCal problem+json answer into a GraphQL error the web app can act on.
 * The problem's own `code` (`entra-relink-required`, `calendar-not-ready`, ...) wins over the status-based one.
 */
export function toError(status: number, problem: unknown): GraphQLError {
	if (status === 401) return fail("Your session is no longer valid. Sign in again.", "UNAUTHENTICATED", status);
	const { detail, code } = (problem ?? {}) as { detail?: unknown; code?: unknown };
	return fail(
		typeof detail === "string" ? detail : `The service answered ${status}`,
		typeof code === "string" ? code : (CODES[status] ?? "INTERNAL_SERVER_ERROR"),
		status
	);
}

type Options = { method?: string; body?: unknown; query?: Record<string, string>; parseAs?: "json" | "text" | "location" };
// "location": do not follow a redirect, answer where it points (null when there is none).

/** Calls one AppieCal service with the user's `Bearer <token>`. */
export async function api<T>(authorization: string, service: Service, path: string, options: Options = {}): Promise<T> {
	if (!authorization) throw toError(401, null);
	const url = new URL(path, process.env[`${service}_URL`]);
	for (const [key, value] of Object.entries(options.query ?? {})) url.searchParams.set(key, value);

	let response: Response;
	try {
		response = await fetch(url, {
			method: options.method ?? (options.body === undefined ? "GET" : "POST"),
			headers: { Authorization: authorization, ...(options.body !== undefined && { "Content-Type": "application/json" }) },
			body: options.body === undefined ? undefined : JSON.stringify(options.body),
			redirect: options.parseAs === "location" ? "manual" : "follow",
			signal: AbortSignal.timeout(30_000)
		});
	} catch (error) {
		console.error(`${service} service unreachable`, error);
		throw fail("Could not reach the AppieCal service", "UPSTREAM_UNAVAILABLE");
	}
	if (options.parseAs === "location" && response.status >= 300 && response.status < 400) return response.headers.get("location") as T;
	if (!response.ok) throw toError(response.status, await response.json().catch(() => null));
	return (options.parseAs === "text" ? await response.text() : await response.json().catch(() => null)) as T;
}
