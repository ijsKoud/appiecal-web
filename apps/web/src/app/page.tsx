import { requireSession } from "@/lib/require-session";
import { Home } from "./home";

export default async function Page({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
	await requireSession();
	return <Home googleResult={(await searchParams).google} />;
}
