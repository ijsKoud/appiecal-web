import { redirect } from "next/navigation";
import { auth } from "./auth";

/** For pages: signed-out visitors go to the sign-in page. The data itself is fetched by the browser. */
export async function requireSession() {
	if (!(await auth.getAccessToken())) redirect("/signin");
}
