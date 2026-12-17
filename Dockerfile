# Builds one app: docker build --build-arg APP=hello --build-arg VERSION=1.2.3 .
FROM node:26-alpine AS build
WORKDIR /src
# Node no longer ships corepack, which installs the pnpm version in package.json.
RUN npm install --global corepack@0.37.0 && corepack enable
COPY . .
ARG APP
RUN --mount=type=cache,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm install --frozen-lockfile && \
    pnpm --filter "./apps/${APP}" run build

FROM node:26-alpine
ARG APP
ARG VERSION
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=8080 APP_VERSION=${VERSION}
WORKDIR /app
# Next's standalone output keeps the workspace layout; static files and public/ are not part of it.
COPY --from=build /src/apps/${APP}/.next/standalone ./
COPY --from=build /src/apps/${APP}/.next/static ./apps/${APP}/.next/static
COPY --from=build /src/apps/${APP}/public ./apps/${APP}/public
WORKDIR /app/apps/${APP}
USER 10001:10001
EXPOSE 8080
CMD ["node", "server.js"]
