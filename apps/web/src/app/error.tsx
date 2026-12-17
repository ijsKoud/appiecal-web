"use client";

import { ErrorText } from "@/components/error-text";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
	return (
		<div className="space-y-4">
			<ErrorText>Something went wrong.</ErrorText>
			<Button variant="outline" onClick={reset}>
				Try again
			</Button>
		</div>
	);
}
