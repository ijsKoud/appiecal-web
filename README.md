# web-monorepo-template

pnpm monorepo template for Next.js front-ends that are released on every merge and deployed to the homelab k3s cluster through [homelab-gitops](https://github.com/ijskoud/homelab-gitops) after a manual approval. The web counterpart of [kotlin-monorepo-template](https://github.com/ijskoud/kotlin-monorepo-template).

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
cp apps/hello/.env.example apps/hello/.env.local
```

```bash
pnpm dev
```

## UI

`@repo/ui/sign-in` is the sign-in page of every app; pass it the app's `name`, `description`, `icon` and sign-in action (see `apps/hello`). The app's `globals.css` needs `@source "../../../../packages/ui/src";`, or Tailwind drops its classes.

Apps use [shadcn/ui](https://ui.shadcn.com); `apps/hello` has the setup and a button. Add a component from inside the app's folder:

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

1. Copy `apps/hello` to `apps/<name>` and set `name` in its `package.json`.
2. In `homelab-gitops`, create `apps/<repo>/<name>/` with the manifests. The image line must start with `ghcr.io/<owner>/<repo>-<name>` (any tag); the pipeline rewrites it. The container listens on 8080; use `/api/health` for the liveness and readiness probes.
3. The deploy fails with a clear message while those manifests are missing.

## `packages/auth`

`createAuth(scopes)` gives an app `handlers` (mount on `app/api/auth/[...all]`), `getUser()`, `getAccessToken()`, `getSessionTimeLeft()`, `signIn()` and `signOut()`; see `apps/hello`. It needs `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `OIDC_ISSUER`, `OIDC_CLIENT_ID` and `OIDC_CLIENT_SECRET`, and the Authentik provider needs the redirect URI `<BETTER_AUTH_URL>/api/auth/callback/authentik`.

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
