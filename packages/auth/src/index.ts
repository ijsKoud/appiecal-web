// Login through Authentik for Next.js apps: Better Auth without a database, tokens live in encrypted cookies.
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const PROVIDER = "authentik";

function required(name: string): string {
	const value = process.env[name];
	if (!value) throw new Error(`${name} is not set`);
	return value;
}

function build(scopes: string[]) {
	return betterAuth({
		baseURL: required("BETTER_AUTH_URL"),
		secret: required("BETTER_AUTH_SECRET"),
		plugins: [
			genericOAuth({
				config: [
					{
						providerId: PROVIDER,
						discoveryUrl: `${required("OIDC_ISSUER").replace(/\/$/, "")}/.well-known/openid-configuration`,
						clientId: required("OIDC_CLIENT_ID"),
						clientSecret: required("OIDC_CLIENT_SECRET"),
						scopes,
						pkce: true,
						// Better Auth needs an email; without the `email` scope Authentik sends none.
						mapProfileToUser: (profile) => ({
							email: profile.email ?? `${profile.sub}@users.invalid`,
							name: String(profile.name ?? profile.preferred_username ?? profile.sub)
						})
					}
				]
			}),
			nextCookies() // must stay last
		]
	});
}

/** The redirect URI to register in Authentik is `<BETTER_AUTH_URL>/api/auth/callback/authentik`. */
export function createAuth(scopes: string[]) {
	// Built on first use, so `next build` needs no environment variables.
	let instance: ReturnType<typeof build> | undefined;
	const auth = () => (instance ??= build(scopes));
	const handler = (request: Request) => auth().handler(request);

	/** The usable access token, with a margin so it does not expire on its way to an API. */
	async function current() {
		try {
			const tokens = await auth().api.getAccessToken({ body: { useAccountCookie: true }, headers: await headers() });
			const expires = tokens.accessTokenExpiresAt;
			const timeLeft = expires ? new Date(expires).getTime() - Date.now() - 10_000 : null;
			if (!tokens.accessToken || (timeLeft !== null && timeLeft <= 0)) return null;
			return { accessToken: tokens.accessToken, timeLeft };
		} catch {
			return null;
		}
	}

	return {
		/** For `app/api/auth/[...all]/route.ts`. */
		handlers: { GET: handler, POST: handler },

		async getUser() {
			const session = await auth().api.getSession({ headers: await headers() });
			return session?.user ?? null;
		},

		/**
		 * The user's Authentik access token, or null when signed out or expired.
		 * Without the `offline_access` scope there is no refresh token, so the user signs in again.
		 */
		async getAccessToken(): Promise<string | null> {
			return (await current())?.accessToken ?? null;
		},

		/** Milliseconds until the access token stops being usable; 0 when expired, null when it has no expiry. */
		async getSessionTimeLeft(): Promise<number | null> {
			const tokens = await current();
			return tokens ? tokens.timeLeft : 0;
		},

		/** Call from a server action. */
		async signIn(callbackURL = "/"): Promise<never> {
			const { url } = await auth().api.signInSocial({
				body: { provider: PROVIDER, callbackURL },
				headers: await headers()
			});
			redirect(url!);
		},

		/** Call from a server action. Ends this app's session, not the Authentik one. */
		async signOut() {
			await auth().api.signOut({ headers: await headers() });
		}
	};
}
