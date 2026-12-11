const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function formatPublishedDate(input: string): string {
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    return input;
  }

  const month = MONTHS[parsed.getUTCMonth()];
  if (!month) {
    return input;
  }

  return `${month} ${parsed.getUTCDate()}, ${parsed.getUTCFullYear()}`;
}

export function isoDate(input: string): string {
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    return input;
  }
  return parsed.toISOString().slice(0, 10);
}
