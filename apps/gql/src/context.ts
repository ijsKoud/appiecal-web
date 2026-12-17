export type Context = {
	/** `Bearer <access token>` of the signed-in user, as the web app sent it. */
	authorization: string;
};
