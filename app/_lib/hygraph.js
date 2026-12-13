import 'server-only';
import { GraphQLClient } from 'graphql-request';

/**
 * Server-only Hygraph client.
 *
 * Nothing in this file (or the env vars it reads) is ever bundled for the
 * browser: `server-only` makes the build fail if a client component imports it.
 *
 *   HYGRAPH_ENDPOINT  Content API endpoint of your Hygraph project
 *   HYGRAPH_TOKEN     Permanent auth token (write access lives here, not in the browser)
 */
function resolveEndpoint() {
  if (process.env.HYGRAPH_ENDPOINT) return process.env.HYGRAPH_ENDPOINT;

  // Legacy fallback so an existing deployment keeps working until HYGRAPH_ENDPOINT
  // is set. Remove NEXT_PUBLIC_MASTER_URL_KEY from your environment afterwards.
  const legacyKey = process.env.NEXT_PUBLIC_MASTER_URL_KEY;
  if (legacyKey) {
    return `https://us-west-2.cdn.hygraph.com/content/${legacyKey}/master`;
  }
  return null;
}

let client;

function getClient() {
  if (client) return client;

  const endpoint = resolveEndpoint();
  if (!endpoint) {
    throw new Error('Hygraph is not configured: set HYGRAPH_ENDPOINT (see .env.example).');
  }

  const headers = process.env.HYGRAPH_TOKEN
    ? { Authorization: `Bearer ${process.env.HYGRAPH_TOKEN}` }
    : {};

  client = new GraphQLClient(endpoint, { headers });
  return client;
}

/**
 * Runs a GraphQL document with variables. Always pass user-controlled values
 * through `variables`, never by concatenating them into the query string.
 */
export function hygraphRequest(document, variables) {
  return getClient().request(document, variables);
}

export function logError(scope, error) {
  console.error(`[${scope}]`, {
    message: error?.message,
    graphqlErrors: error?.response?.errors?.map((e) => e.message),
  });
}
