export const MISSED_CALL_TEXTBACK_BODY = "Hi, we missed your call — reply STOP to opt out.";

const ANSWERED_CALL_STATUSES = new Set(["answered"]);

/**
 * A voice call is treated as missed when its status is not an answered status.
 * (Live Twilio call-event wiring can tighten this later without changing the
 * textback flow.)
 */
export function isMissedCallStatus(status?: string | null): boolean {
  const normalized = (status ?? "").trim().toLowerCase();
  if (!normalized) {
    return true;
  }
  return !ANSWERED_CALL_STATUSES.has(normalized);
}
