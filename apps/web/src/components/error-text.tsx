import { Alert, AlertDescription } from "./ui/alert";

export function ErrorText({ children }: { children?: React.ReactNode }) {
	return children ? (
		<Alert variant="destructive">
			<AlertDescription>{children}</AlertDescription>
		</Alert>
	) : null;
}
