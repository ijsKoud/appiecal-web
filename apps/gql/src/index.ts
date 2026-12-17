// Internal service: only the web app's server calls it. The AppieCal services check the token.
import { createServer } from "node:http";
import { ApolloServer, HeaderMap } from "@apollo/server";
import { unwrapResolverError } from "@apollo/server/errors";
import { GraphQLError } from "graphql";
import type { Context } from "./context.ts";
import { application } from "./schema.ts";

for (const name of ["IDP_URL", "SCHEDULE_URL", "CALENDAR_URL", "SYNC_URL"]) if (!process.env[name]) throw new Error(`${name} is not set`);

const apollo = new ApolloServer<Context>({
	gateway: {
		async load() {
			return { executor: application.createApolloExecutor() };
		},
		onSchemaLoadOrUpdate(callback) {
			callback({ apiSchema: application.schema } as never);
			return () => {};
		},
		async stop() {}
	},
	includeStacktraceInErrorResponses: false,
	// Errors we threw on purpose pass through; anything unexpected is logged and hidden.
	formatError: (formatted, error) => {
		const original = unwrapResolverError(error);
		if (original instanceof GraphQLError) return formatted;
		console.error(original);
		return { message: "Something went wrong", extensions: { code: "INTERNAL_SERVER_ERROR" } };
	}
});
await apollo.start();

const MAX_BODY = 100_000;

createServer(async (req, res) => {
	try {
		if (req.url === "/api/health")
			return res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ status: "UP" }));
		if (req.method !== "POST") return res.writeHead(405).end();

		let text = "";
		for await (const chunk of req) {
			text += chunk;
			if (text.length > MAX_BODY) return res.writeHead(413).end();
		}
		const headers = new HeaderMap([["content-type", req.headers["content-type"] ?? ""]]);
		let body: unknown;
		try {
			body = JSON.parse(text);
		} catch {
			return res.writeHead(400).end();
		}
		const result = await apollo.executeHTTPGraphQLRequest({
			httpGraphQLRequest: { method: "POST", headers, search: "", body },
			context: async () => ({ authorization: String(req.headers["x-authorization"] ?? "") })
		});
		res.writeHead(result.status ?? 200, Object.fromEntries(result.headers));
		if (result.body.kind === "complete") return res.end(result.body.string);
		for await (const chunk of result.body.asyncIterator) res.write(chunk);
		res.end();
	} catch (error) {
		console.error(error);
		res.writeHead(500).end();
	}
}).listen(Number(process.env.PORT ?? 4000), process.env.HOST ?? "127.0.0.1", () => console.log("GraphQL server ready"));
