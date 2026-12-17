/** For the Kubernetes liveness and readiness probes. */
export function GET() {
	return Response.json({ status: "UP", version: process.env.APP_VERSION ?? "dev" });
}
