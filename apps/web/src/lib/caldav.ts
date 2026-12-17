export type Provider = "icloud" | "fastmail" | "password" | "token";

type Preset = {
	label: string;
	/** Fixed server address; the others ask for it. */
	baseUrl?: string;
	/** What the user types: a username and password (sent as `Basic`), or the scheme and token as they are. */
	login: "password" | "token";
	usernameLabel?: string;
	passwordLabel?: string;
	help?: { text: string; href?: string; link?: string };
};

export const PROVIDERS: Record<Provider, Preset> = {
	icloud: {
		label: "iCloud",
		baseUrl: "https://caldav.icloud.com",
		login: "password",
		usernameLabel: "Apple ID",
		passwordLabel: "App-specific password",
		help: {
			text: "Your normal Apple password does not work. Create an app-specific password under Sign-In and Security.",
			href: "https://account.apple.com/account/manage",
			link: "Open your Apple account"
		}
	},
	fastmail: {
		label: "Fastmail",
		baseUrl: "https://caldav.fastmail.com",
		login: "password",
		usernameLabel: "Fastmail address",
		passwordLabel: "App password",
		help: { text: "Create an app password with CalDAV access under Settings, Privacy & Security, Integrations." }
	},
	password: { label: "Other CalDAV server (username and password)", login: "password", usernameLabel: "Username", passwordLabel: "Password" },
	token: { label: "Other CalDAV server (token)", login: "token" }
};

export type CaldavForm = { baseUrl: string; username: string; password: string; authScope: string; authToken: string };

/** What the calendar service wants for a provider and the typed fields (`authToken` of `Basic` is `base64(user:password)`). */
export function credentials(provider: Provider, form: CaldavForm): { baseUrl: string; authScope: string; authToken: string } {
	const preset = PROVIDERS[provider];
	const baseUrl = (preset.baseUrl ?? form.baseUrl).trim();
	if (preset.login === "token") return { baseUrl, authScope: form.authScope.trim(), authToken: form.authToken.trim() };
	const bytes = new TextEncoder().encode(`${form.username.trim()}:${form.password.trim()}`);
	return { baseUrl, authScope: "Basic", authToken: btoa(String.fromCharCode(...bytes)) };
}
