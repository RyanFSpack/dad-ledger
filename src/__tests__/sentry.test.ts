import { afterEach, describe, expect, it } from "vitest";
import { getSentryInitOptions } from "@/lib/sentry";

const originalDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

afterEach(() => {
  if (originalDsn === undefined) {
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;
  } else {
    process.env.NEXT_PUBLIC_SENTRY_DSN = originalDsn;
  }
});

describe("Sentry init options", () => {
  it("stays a no-op when NEXT_PUBLIC_SENTRY_DSN is unset", () => {
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;

    const options = getSentryInitOptions();

    expect(options.dsn).toBeUndefined();
    expect(options.enabled).toBe(false);
    expect(options.sendDefaultPii).toBe(false);
    expect(options.tracesSampleRate).toBe(0.1);
  });

  it("stays a no-op when NEXT_PUBLIC_SENTRY_DSN is empty", () => {
    process.env.NEXT_PUBLIC_SENTRY_DSN = "";

    const options = getSentryInitOptions();

    expect(options.enabled).toBe(false);
    expect(options.sendDefaultPii).toBe(false);
    expect(options.tracesSampleRate).toBe(0.1);
  });

  it("enables reporting from the environment DSN without default PII or replay", () => {
    process.env.NEXT_PUBLIC_SENTRY_DSN = "test-dsn";

    const options = getSentryInitOptions();

    expect(options.dsn).toBe(process.env.NEXT_PUBLIC_SENTRY_DSN);
    expect(options.enabled).toBe(true);
    expect(options.sendDefaultPii).toBe(false);
    expect(options.tracesSampleRate).toBe(0.1);
    expect(options.dataCollection.userInfo).toBe(false);
    expect(options).not.toHaveProperty("replaysSessionSampleRate");
    expect(options).not.toHaveProperty("replaysOnErrorSampleRate");
  });
});
