import type { DataCollection } from "@sentry/core";

/**
 * Shared Sentry init options for client, server, and edge.
 * DSN comes only from NEXT_PUBLIC_SENTRY_DSN. Unset DSN keeps the SDK a no-op.
 */
export type SentryInitOptions = {
  dsn: string | undefined;
  enabled: boolean;
  sendDefaultPii: false;
  tracesSampleRate: 0.1;
  dataCollection: DataCollection;
};

const privacyDataCollection: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
};

export function getSentryInitOptions(): SentryInitOptions {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

  return {
    dsn,
    enabled: Boolean(dsn),
    sendDefaultPii: false,
    tracesSampleRate: 0.1,
    dataCollection: privacyDataCollection,
  };
}
