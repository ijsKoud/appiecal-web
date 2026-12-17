import { toast } from "sonner";
import { errorCode } from "./query-error";
import { explain, type Fix } from "@/lib/problem";

/** Tells the user what failed, with a button for the fix when there is one. */
export function reportError(title: string, error: unknown, onFix: (fix: Fix) => void) {
	const { message, fix, fixLabel } = explain(errorCode(error), error instanceof Error ? error.message : String(error));
	toast.error(title, { description: message, action: fix && { label: fixLabel!, onClick: () => onFix(fix) } });
}
