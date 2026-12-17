import { createAuth } from "@repo/auth";

// `klrnbk:appiecal` is the scope every AppieCal service requires. No `offline_access`: the session ends with the access token.
export const auth = createAuth(["openid", "profile", "email", "klrnbk:appiecal"]);
