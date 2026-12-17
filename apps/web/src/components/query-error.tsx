import Link from "next/link";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { ErrorText } from "./error-text";
import { Button } from "./ui/button";

export const errorCode = (error: unknown) =>
	CombinedGraphQLErrors.is(error) ? error.errors[0]?.extensions?.code : undefined;

/** A failed page load: what went wrong, and the way out. */
export function QueryError({ error, retry }: { error: Error; retry: () => void }) {
	const code = errorCode(error);
	return (
		<div className="space-y-4">
			<ErrorText>{error.message}</ErrorText>
			{code === "UNAUTHENTICATED" ? (
				<Button asChild variant="outline">
					<Link href="/signin">Sign in again</Link>
				</Button>
			) : (
				code !== "NOT_FOUND" && (
					<Button variant="outline" onClick={retry}>
						Try again
					</Button>
				)
			)}
		</div>
	);
}
