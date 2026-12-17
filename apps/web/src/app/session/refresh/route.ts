import { auth } from "@/lib/auth";

/** Opened in a new window by the expiry warning: signs in again, then reports back and closes. */
export async function GET() {
	await auth.signIn("/session/refreshed");
}
