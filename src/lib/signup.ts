export type SignupSource =
  | { kind: "script"; src: string }
  | { kind: "form"; action: string }
  | { kind: "unset" };

const EMBED_ID = /^[0-9]+$/;

function httpsUrl(value: string | undefined): URL | null {
  if (!value?.trim()) {
    return null;
  }

  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:") {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

/**
 * Email signup is configured only from the environment.
 * KAJABI_FORM_URL is used as given: an embed.js URL becomes the embed,
 * any other https URL becomes the form action.
 * KAJABI_EMBED_ID is used only with a site origin in KAJABI_FORM_URL,
 * to build Kajabi's documented /forms/<id>/embed.js path on that origin.
 * No host or endpoint is filled in when those values are empty.
 */
export function getSignupSource(): SignupSource {
  const formUrl = httpsUrl(process.env.KAJABI_FORM_URL);
  const embedId = process.env.KAJABI_EMBED_ID?.trim() ?? "";
  const id = EMBED_ID.test(embedId) ? embedId : "";

  if (formUrl?.pathname.endsWith("/embed.js")) {
    return { kind: "script", src: formUrl.toString() };
  }

  if (formUrl && id && (formUrl.pathname === "/" || formUrl.pathname === "")) {
    const src = new URL(`/forms/${id}/embed.js`, formUrl.origin);
    return { kind: "script", src: src.toString() };
  }

  if (formUrl) {
    return { kind: "form", action: formUrl.toString() };
  }

  return { kind: "unset" };
}
