import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { ApolloProvider } from "@/components/apollo-provider";
import { EntraBanner } from "@/components/entra-banner";
import { SessionWatcher } from "@/components/session-watcher";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { signOut } from "./actions";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = { title: "AppieCal" };
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
	const user = await auth.getUser();
	const timeLeft = user ? await auth.getSessionTimeLeft() : null;
	return (
		<html lang="en" className={cn("font-sans", geist.variable)}>
			<body>
				<div className="mx-auto max-w-3xl p-4 sm:p-6">
					{user && (
						<header className="mb-8 flex flex-wrap items-center gap-4 border-b pb-3">
							<Link href="/" className="font-semibold">
								AppieCal
							</Link>
							<Link href="/explorer" className="text-sm underline-offset-4 hover:underline">
								Explorer
							</Link>
							<form action={signOut} className="ml-auto flex items-center gap-3 text-sm">
								<span>{user.name}</span>
								<Button variant="outline">Sign out</Button>
							</form>
						</header>
					)}
					<ApolloProvider>
						{user && <EntraBanner />}
						<main>{children}</main>
					</ApolloProvider>
					{timeLeft !== null && <SessionWatcher timeLeft={timeLeft} />}
				</div>
				<Toaster position="bottom-right" />
			</body>
		</html>
	);
}
