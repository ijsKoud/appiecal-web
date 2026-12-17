import { SignIn } from "@repo/ui/sign-in";
import { CalendarSync } from "lucide-react";
import { signIn } from "@/app/actions";

export default function SignInPage() {
	return (
		<SignIn
			name="AppieCal"
			description="Sync your @ AH work schedule with any calendar."
			icon={<CalendarSync className="size-7" />}
			action={signIn}
		/>
	);
}
