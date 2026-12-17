import { SignIn } from "@repo/ui/sign-in";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function signIn() {
	"use server";
	await auth.signIn();
}

async function signOut() {
	"use server";
	await auth.signOut();
}

export default async function Page() {
	const user = await auth.getUser();
	if (!user) return <SignIn name="hello" description="A starter app of the web monorepo template." action={signIn} />;
	return (
		<main className="space-y-4">
			<h1 className="text-2xl font-semibold">Hello, {user.name}</h1>
			<form action={signOut}>
				<Button variant="outline">Sign out</Button>
			</form>
		</main>
	);
}
