import { requireSession } from "@/lib/require-session";
import { Home } from "./home";

export default async function Page() {
	await requireSession();
	return <Home />;
}
