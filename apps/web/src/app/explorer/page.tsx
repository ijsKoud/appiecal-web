import { requireSession } from "@/lib/require-session";
import { Explorer } from "./explorer";

export default async function Page() {
	await requireSession();
	return <Explorer />;
}
