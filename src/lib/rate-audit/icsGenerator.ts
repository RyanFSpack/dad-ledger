const RECHECK_URL = "https://www.dadledger.com/rate-audit/app";

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatIcsDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = pad2(date.getUTCMonth() + 1);
  const day = pad2(date.getUTCDate());
  return `${year}${month}${day}`;
}

function formatIcsTimestamp(date: Date): string {
  return (
    formatIcsDate(date) +
    "T" +
    pad2(date.getUTCHours()) +
    pad2(date.getUTCMinutes()) +
    pad2(date.getUTCSeconds()) +
    "Z"
  );
}

function addUtcDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function generateRecheckIcs(
  baseDate: Date = new Date(),
  daysAhead = 90
): string {
  const startDate = addUtcDays(baseDate, daysAhead);
  const endDate = addUtcDays(startDate, 1);
  const dtStart = formatIcsDate(startDate);
  const dtEnd = formatIcsDate(endDate);
  const dtStamp = formatIcsTimestamp(baseDate);
  const uid = `rate-audit-recheck-${dtStart}@dadledger.com`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Dad Ledger//Rate & Bill Check//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    "SUMMARY:Bank of Dad 90-Day Rate & Bill Recheck",
    `DESCRIPTION:Run your 3-minute household rate & bill recheck at ${RECHECK_URL}`,
    `URL:${RECHECK_URL}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}

export function createRecheckIcsBlob(
  baseDate: Date = new Date(),
  daysAhead = 90
): Blob | null {
  if (typeof Blob === "undefined") {
    return null;
  }
  const content = generateRecheckIcs(baseDate, daysAhead);
  return new Blob([content], { type: "text/calendar;charset=utf-8" });
}
