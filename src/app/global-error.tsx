"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-full flex-col">
        <title>Error · The Dad Ledger</title>
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="kicker">Error</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            Something went wrong.
          </h1>
          <p className="mt-6">
            <button
              className="button button-primary"
              type="button"
              onClick={() => retry()}
            >
              Try again
            </button>
          </p>
        </div>
      </body>
    </html>
  );
}
