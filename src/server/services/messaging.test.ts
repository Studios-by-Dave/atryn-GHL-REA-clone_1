import { describe, expect, it } from "vitest";
import { isMissedCallStatus, MISSED_CALL_TEXTBACK_BODY } from "./missed-call";

describe("isMissedCallStatus", () => {
  it("treats an unanswered call as missed", () => {
    expect(isMissedCallStatus("no-answer")).toBe(true);
    expect(isMissedCallStatus("NO-ANSWER")).toBe(true);
    expect(isMissedCallStatus("completed")).toBe(true);
    expect(isMissedCallStatus("failed")).toBe(true);
  });

  it("does not treat an answered call as missed", () => {
    expect(isMissedCallStatus("answered")).toBe(false);
    expect(isMissedCallStatus("ANSWERED")).toBe(false);
  });

  it("treats a missing status as missed", () => {
    expect(isMissedCallStatus(undefined)).toBe(true);
    expect(isMissedCallStatus(null)).toBe(true);
    expect(isMissedCallStatus("")).toBe(true);
  });
});

describe("MISSED_CALL_TEXTBACK_BODY", () => {
  it("asks the contact to opt out of SMS", () => {
    expect(MISSED_CALL_TEXTBACK_BODY).toContain("STOP");
  });
});
