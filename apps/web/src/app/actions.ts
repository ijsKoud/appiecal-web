"use server";

// Only what concerns the session; data goes through GraphQL.
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function sessionTimeLeft() {
	return auth.getSessionTimeLeft();
}

export async function signIn() {
	await auth.signIn();
}

export async function signOut() {
	await auth.signOut();
	redirect("/signin");
}
