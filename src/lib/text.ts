function fromCodePoint(value: string, radix: number): string {
  const code = Number.parseInt(value, radix);
  if (!Number.isInteger(code) || code < 0 || code > 0x10ffff) {
    return "";
  }
  return String.fromCodePoint(code);
}

export function decodeHtml(value: string): string {
  let current = value;

  for (let pass = 0; pass < 2; pass += 1) {
    const next = current
      .replace(/&#(\d+);/g, (_, digits: string) => fromCodePoint(digits, 10))
      .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => fromCodePoint(hex, 16))
      .replace(/&nbsp;/gi, " ")
      .replace(/&quot;/gi, '"')
      .replace(/&apos;/gi, "'")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&amp;/gi, "&");

    if (next === current) {
      break;
    }
    current = next;
  }

  return current;
}

export function plainText(value: string): string {
  return decodeHtml(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/([a-z])([.!?])([A-Z])/g, "$1$2 $3")
    .trim();
}

export function excerpt(value: string, max = 180): string {
  const text = plainText(value);
  if (text.length <= max) {
    return text;
  }

  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  const base = space > 80 ? cut.slice(0, space) : cut;
  return `${base.trimEnd()}…`;
}
