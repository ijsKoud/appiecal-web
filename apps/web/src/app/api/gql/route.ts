// The browser's only way to the GraphQL service: adds the signed-in user's access token, which never reaches the browser.
import { auth } from "@/lib/auth";

const failure = (message: string, code: string, status = 200) =>
	// 200 by default, so Apollo Client reads the GraphQL error instead of a bare network error.
	Response.json({ errors: [{ message, extensions: { code } }] }, { status });

export async function POST(request: Request) {
	// Cookies also travel from sibling subdomains, so only accept JSON posted by this app's own pages.
	const origin = request.headers.get("origin");
	if (
		origin !== new URL(process.env.BETTER_AUTH_URL!).origin ||
		!request.headers.get("content-type")?.startsWith("application/json")
	)
		return failure("Request refused", "FORBIDDEN", 403);

	const token = await auth.getAccessToken();
	if (!token) return failure("Your session expired. Sign in again.", "UNAUTHENTICATED");

	try {
		const response = await fetch(process.env.GRAPHQL_URL!, {
			method: "POST",
			headers: { "Content-Type": "application/json", "X-Authorization": `Bearer ${token}` },
			body: await request.text(),
			cache: "no-store",
			signal: AbortSignal.timeout(20_000)
		});
		return new Response(response.body, {
			status: response.status,
			headers: { "Content-Type": response.headers.get("content-type") ?? "application/json", "Cache-Control": "no-store" }
		});
	} catch (error) {
		console.error("GraphQL service unreachable", error);
		return failure("Could not reach tokensmith. Try again.", "UPSTREAM_UNAVAILABLE");
	}
}
