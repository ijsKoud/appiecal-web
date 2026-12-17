"use client";

import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider as Provider } from "@apollo/client/react";
import { useState } from "react";

export function ApolloProvider({ children }: { children: React.ReactNode }) {
	const [client] = useState(
		() =>
			new ApolloClient({
				link: new HttpLink({ uri: "/api/gql" }),
				cache: new InMemoryCache()
			})
	);
	return <Provider client={client}>{children}</Provider>;
}
