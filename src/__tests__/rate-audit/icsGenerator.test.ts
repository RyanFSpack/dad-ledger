import { describe, expect, it } from "vitest";
import {
  createRecheckIcsBlob,
  generateRecheckIcs,
} from "@/lib/rate-audit/icsGenerator";

describe("icsGenerator", () => {
  it("generates valid RFC 5545 VCALENDAR with DTSTART = baseDate + 90 days and /rate-audit/app", () => {
    const baseDate = new Date("2026-12-11T12:00:00Z");
    const ics = generateRecheckIcs(baseDate, 90);

    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("END:VEVENT");
    // 2026-12-11 + 90 days = 2027-03-11
    expect(ics).toContain("DTSTART;VALUE=DATE:20270311");
    expect(ics).toContain("DTEND;VALUE=DATE:20270312");
    expect(ics).toContain("https://www.dadledger.com/rate-audit/app");
  });

  it("creates a calendar Blob when Blob is available", () => {
    const baseDate = new Date("2026-12-11T12:00:00Z");
    const blob = createRecheckIcsBlob(baseDate, 90);
    if (typeof Blob !== "undefined") {
      expect(blob).not.toBeNull();
      expect(blob?.type).toContain("text/calendar");
    } else {
      expect(blob).toBeNull();
    }
  });
});
