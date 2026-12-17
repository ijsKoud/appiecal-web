// The sign-in page every app shares. It uses the theme colours of the app, which must let Tailwind scan this
// folder (`@source` in globals.css).

type Props = {
	/** The application's name */
	name: string;
	description: string;
	/** Shown in the brand-coloured tile; defaults to the first letter of the name */
	icon?: React.ReactNode;
	/** A server action that starts the login */
	action: () => Promise<void>;
};

export function SignIn({ name, description, icon, action }: Props) {
	return (
		<div className="flex min-h-[85vh] items-center justify-center">
			<div className="w-full max-w-sm space-y-6 rounded-xl border border-t-4 border-t-primary bg-card p-8 text-center text-card-foreground">
				<div className="flex flex-col items-center gap-3">
					<span
						aria-hidden
						className="flex size-14 items-center justify-center rounded-2xl bg-primary text-2xl font-semibold text-primary-foreground uppercase"
					>
						{icon ?? name.charAt(0)}
					</span>
					<h1 className="text-2xl font-semibold">{name}</h1>
					<p className="text-sm text-muted-foreground">{description}</p>
				</div>
				<form action={action}>
					<button className="h-10 w-full cursor-pointer rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
						Sign in with KLRNBK Systems
					</button>
				</form>
				<p className="text-xs text-muted-foreground">You also see this page when your session has expired.</p>
			</div>
		</div>
	);
}
