import { afterEach, describe, expect, it } from "vitest";
import { getSignupSource } from "@/lib/signup";

const originalFormUrl = process.env.KAJABI_FORM_URL;
const originalEmbedId = process.env.KAJABI_EMBED_ID;

afterEach(() => {
  if (originalFormUrl === undefined) {
    delete process.env.KAJABI_FORM_URL;
  } else {
    process.env.KAJABI_FORM_URL = originalFormUrl;
  }

  if (originalEmbedId === undefined) {
    delete process.env.KAJABI_EMBED_ID;
  } else {
    process.env.KAJABI_EMBED_ID = originalEmbedId;
  }
});

describe("getSignupSource", () => {
  it("falls back to the newsletter embed when KAJABI_FORM_URL is empty", () => {
    delete process.env.KAJABI_FORM_URL;
    delete process.env.KAJABI_EMBED_ID;

    expect(getSignupSource()).toEqual({
      kind: "script",
      src: "https://www.ryanfieldsspack.com/forms/2149228409/embed.js",
    });
  });

  it("lets a configured KAJABI_FORM_URL win over the newsletter fallback", () => {
    process.env.KAJABI_FORM_URL =
      "https://example.mykajabi.com/forms/999/embed.js";
    delete process.env.KAJABI_EMBED_ID;

    expect(getSignupSource()).toEqual({
      kind: "script",
      src: "https://example.mykajabi.com/forms/999/embed.js",
    });
  });
});
