# AppieCal web

Front-end of [AppieCal](https://github.com/ijsKoud/appiecal): sync your @ AH work schedule with any calendar. Built from [web-monorepo-template](https://github.com/ijsKoud/web-monorepo-template) (release and deploy work as described there). The previous code lives, read-only, in [appiecal-web-legacy](https://github.com/ijsKoud/appiecal-web-legacy).

```
browser -> /api/gql (apps/web) -> apps/gql (Apollo Server) -> idp, schedule, calendar, sync
```

The browser never sees the access token it signed in with: `/api/gql` adds it and `apps/gql` passes it on as `Authorization: Bearer` to the services, which check it (scope `klrnbk:appiecal`). `apps/gql` must not be reachable from outside. Problem responses of the services keep their `code` (`entra-relink-required`, `calendar-not-ready`, ...) as `extensions.code` of the GraphQL error.

After changing a `.graphql` file, run `pnpm -r run codegen`. `apps/gql` is not a Next.js app, so it has its own `Dockerfile`. The service types in `apps/gql/src/types` come from the services' OpenAPI specs: after a service changes its API, run `pnpm --filter gql generate-api` (needs `kubectl` access to the cluster) and commit the result.

The access token is not refreshed (no `offline_access`): the app warns you 5 and 1 minutes before it expires, with a button that signs you in again in a new window, and signs you out once it has.

## Run it

Sign-in needs the existing AppieCal provider in Authentik with the redirect URI `http://localhost:3000/api/auth/callback/authentik`. The services are not public: port-forward them with `kubectl` and put the addresses in `apps/gql/.env.local`.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
cp apps/gql/.env.example apps/gql/.env.local
pnpm dev
```

```
apps/<app>        deployable Next.js apps (one image each)
packages/<name>   shared libraries, used as "workspace:*" dependencies
packages/auth     Authentik login with Better Auth, no database (maintained by the template)
packages/ui       the shared sign-in page (maintained by the template)
tools/release     the release tool: bump detection, affected projects (TypeScript, no dependencies, tested)
```

A new `apps/*` or `packages/*` directory with a `package.json` is picked up automatically.

```bash
npm install --global corepack
corepack enable
```

```bash
pnpm install
```

```bash
cp apps/web/.env.example apps/web/.env.local
```

```bash
pnpm dev
```

## UI

`@repo/ui/sign-in` is the sign-in page of every app; pass it the app's `name`, `description`, `icon` and sign-in action (see `apps/web`). The app's `globals.css` needs `@source "../../../../packages/ui/src";`, or Tailwind drops its classes.

Apps use [shadcn/ui](https://ui.shadcn.com); `apps/web` has the setup and a button. Add a component from inside the app's folder:

```bash
pnpm dlx shadcn@latest add card
```

An app that is not a Next.js app puts its own `Dockerfile` in its folder; the release workflow then uses that one. It gets the same `APP` and `VERSION` build arguments and the repository root as context.

## How releases work

1. **Pull request**: the title must be a [Conventional Commit](https://www.conventionalcommits.org) because PRs are squash-merged and the title becomes the commit on `main`. CI lints everything, typechecks, tests and builds the affected projects, and comments which versions the PR would release.
2. **Merge to main**: every affected app gets a new version, an image `ghcr.io/<owner>/<repo>-<app>:<version>`, a git tag `<app>/v<version>` and a GitHub Release. Nothing is deployed yet.
3. **Deploy**: a `Deploy` run is started per release and waits for approval on the `production` environment. After approval it sets the image in `homelab-gitops/apps/<repo>/<app>/`, syncs ArgoCD and waits until the application is healthy. It is skipped if gitops already holds a newer version.
4. **Rollback**: run the `Deploy` workflow by hand with an existing `service`, `version` and `rollback` ticked.

| Change | Own commit type | App bump |
|---|---|---|
| In `apps/<app>` | `feat` | minor |
| | `fix`, `chore`, `docs`, anything else | patch |
| | `type!:` or `BREAKING CHANGE:` footer | major |
| In a package the app depends on (transitively) | any | patch |
| | breaking | minor |
| In root `package.json`, lockfile, workspace file, `tsconfig.base.json`, `Dockerfile` | any | patch for every app |
| Only `README`, `.github`, `tools`, `docs`, lint config | | nothing is released |

An app's first release is `0.1.0`. Versions come from git tags only; the running image has `APP_VERSION`.

## Adding an app

1. Copy `apps/web` to `apps/<name>` and set `name` in its `package.json`.
2. In `homelab-gitops`, create `apps/<repo>/<name>/` with the manifests. The image line must start with `ghcr.io/<owner>/<repo>-<name>` (any tag); the pipeline rewrites it. The container listens on 8080; use `/api/health` for the liveness and readiness probes.
3. The deploy fails with a clear message while those manifests are missing.

## `packages/auth`

`createAuth(scopes)` gives an app `handlers` (mount on `app/api/auth/[...all]`), `getUser()`, `getAccessToken()`, `getSessionTimeLeft()`, `signIn()` and `signOut()`; see `apps/web`. It needs `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `OIDC_ISSUER`, `OIDC_CLIENT_ID` and `OIDC_CLIENT_SECRET`, and the Authentik provider needs the redirect URI `<BETTER_AUTH_URL>/api/auth/callback/authentik`.

## One-time setup for a repository created from this template

- [ ] Create the GitHub repository from this template (so template sync can link the history) and name it as you want the gitops project and namespace to be named.
- [ ] Settings → Actions → General: allow GitHub Actions to create pull requests; default workflow permissions: read and write.
- [ ] Optional: set the repository variable `PROJECT_NAME` to pin the gitops project and image prefix.
- [ ] Settings → Environments: create `production` with yourself as required reviewer.
- [ ] Secrets available to the repo (sync them with Phase): `APP_CLIENT_ID`, `APP_PRIVATE_KEY`, `ARGOCD_SERVER_URL`, `ARGOCD_TOKEN`, `TAILSCALE_CLIENT_ID`, `TAILSCALE_CLIENT_SECRET` (see kotlin-monorepo-template).
- [ ] Branch protection on `main`: require the `Pull request / check` job, squash merging only, "Pull request title" as the squash commit message.
- [ ] After the first release of each app: make its GHCR package public.

## Template sync

`template-sync.yaml` runs weekly in derived repos and opens a PR with changes to the shared pipeline, `packages/auth` and `packages/ui`. Files in `.templatesyncignore` (apps, your own packages, README, root `package.json`, the lockfile) are never touched. When a sync changes the dependencies of `packages/auth`, run `pnpm install` on that PR to update the lockfile. Edit the pipeline in the template, not in the derived repos.

## License

[MIT](LICENSE)

## Linking Google Calendar

The calendar service only offers Google when it has a Google OAuth client (see its docs: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_RETURN_URL`). Without one, "Continue with Google" shows an error. With one:

1. Register `<BETTER_AUTH_URL>/api/google/callback` as an authorized redirect URI of the OAuth client, and set the same value as `GOOGLE_REDIRECT_URI` on the calendar service. The calendar service is not public, so Google's redirect lands on this app, which hands `code` and `state` to the service through `apps/gql` (`completeGoogleLink`).
2. Set `GOOGLE_RETURN_URL` on the calendar service to `<BETTER_AUTH_URL>/`. The service answers the callback with a redirect to it (`?google=linked` or `?google=error`); `apps/gql` reads the result from that redirect and does not follow it.
3. Back on the main page a toast says how it went.

