# Used by the release workflow instead of the root Dockerfile, which builds Next.js apps.
FROM node:26-alpine AS build
WORKDIR /src
# Node no longer ships corepack, which installs the pnpm version in package.json.
RUN npm install --global corepack@0.37.0 && corepack enable
COPY . .
ARG APP
RUN pnpm install --frozen-lockfile && pnpm --filter "./apps/${APP}" deploy --legacy --prod /out

FROM node:26-alpine
ARG VERSION
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080 APP_VERSION=${VERSION}
WORKDIR /app
COPY --from=build /out ./
USER 10001:10001
EXPOSE 8080
# Node runs the TypeScript sources as they are.
CMD ["node", "src/index.ts"]
