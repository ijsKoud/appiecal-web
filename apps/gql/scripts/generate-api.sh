#!/usr/bin/env bash
# Regenerates src/types/<service>.ts from the running services' OpenAPI specs, through kubectl port-forward.
# Needs kubectl access to the cluster. Run: pnpm --filter gql generate-api
set -euo pipefail
cd "$(dirname "$0")/.."
NAMESPACE=${NAMESPACE:-appiecal}
port=18080
pids=()
trap 'kill "${pids[@]}" 2>/dev/null || true' EXIT
for service in idp schedule calendar sync; do
	kubectl -n "$NAMESPACE" port-forward "svc/$service" "$port:80" >/dev/null &
	pids+=($!)
	for _ in $(seq 1 20); do curl -sf -o /dev/null "localhost:$port/v3/api-docs" && break || sleep 0.5; done
	pnpm exec openapi-typescript "http://localhost:$port/v3/api-docs" -o "src/types/$service.ts"
	port=$((port + 1))
done
