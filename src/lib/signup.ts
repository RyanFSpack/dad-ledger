export type SignupSource =
  | { kind: "script"; src: string }
  | { kind: "form"; action: string }
  | { kind: "unset" };

const EMBED_ID = /^[0-9]+$/;

/** Same Kajabi site origin as the `/rate-audit` embed in `public/kajabi/rate-audit-form.html`. */
const KAJABI_SITE_ORIGIN = "https://www.ryanfieldsspack.com";
const NEWSLETTER_FORM_ID = "2149228409";
const NEWSLETTER_EMBED_SRC = `${KAJABI_SITE_ORIGIN}/forms/${NEWSLETTER_FORM_ID}/embed.js`;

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
 * Email signup prefers KAJABI_FORM_URL when it is set:
 * an embed.js URL becomes the embed, any other https URL becomes the form action.
 * KAJABI_EMBED_ID is used only with a site origin in KAJABI_FORM_URL,
 * to build Kajabi's documented /forms/<id>/embed.js path on that origin.
 * When KAJABI_FORM_URL is empty, fall back to the newsletter embed on the
 * same Kajabi origin as the rate-audit form.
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

  return { kind: "script", src: NEWSLETTER_EMBED_SRC };
}
