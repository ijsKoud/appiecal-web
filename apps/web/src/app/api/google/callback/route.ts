// Where Google sends the browser after the consent page. The calendar service is not reachable from here,
// so the code goes to it through the GraphQL service, with the signed-in user's token.
import { auth } from "@/lib/auth";

const COMPLETE = "mutation($code: String!, $state: String!) { completeGoogleLink(code: $code, state: $state) }";

export async function GET(request: Request) {
	const home = new URL("/", process.env.BETTER_AUTH_URL!);
	const done = (result: "linked" | "error") => {
		home.searchParams.set("google", result);
		return Response.redirect(home, 303);
	};

	const params = new URL(request.url).searchParams;
	const code = params.get("code");
	const state = params.get("state");
	const token = await auth.getAccessToken();
	if (!code || !state || !token) return done("error"); // the user said no, or the session ran out meanwhile

	try {
		const response = await fetch(process.env.GRAPHQL_URL!, {
			method: "POST",
			headers: { "Content-Type": "application/json", "X-Authorization": `Bearer ${token}` },
			body: JSON.stringify({ query: COMPLETE, variables: { code, state } }),
			cache: "no-store",
			signal: AbortSignal.timeout(30_000)
		});
		const body = (await response.json()) as { data?: { completeGoogleLink?: boolean } };
		return done(body.data?.completeGoogleLink ? "linked" : "error");
	} catch (error) {
		console.error("Linking Google failed", error);
		return done("error");
	}
}
