import { NextResponse } from "next/server";
import { z } from "zod";
import { twilioVoiceCallSchema } from "@/features/messaging/schemas";
import { ingestMissedCall } from "@/server/services/messaging";
import { verifyTwilioSignature } from "@/server/messaging/verify";

/**
 * Twilio voice / missed-call webhook. Receives call status events; when the
 * call is missed, the messaging service texts back via the consent-checked SMS
 * path. The webhook URL must include the tenant it belongs to:
 * `/api/webhooks/twilio/voice?subAccountId=<uuid>`.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const subAccountId = url.searchParams.get("subAccountId") ?? "";
  if (!z.uuid().safeParse(subAccountId).success) {
    return NextResponse.json({ ok: false, error: "missing_subaccount" }, { status: 400 });
  }

  const text = await request.text();
  const params = Object.fromEntries(new URLSearchParams(text)) as Record<string, string>;

  if (!verifyTwilioSignature(request, params)) {
    return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 401 });
  }

  const parsed = twilioVoiceCallSchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  try {
    const result = await ingestMissedCall({
      subAccountId,
      callSid: parsed.data.CallSid,
      from: parsed.data.From,
      status: parsed.data.CallStatus ?? "completed",
    });
    return NextResponse.json({
      ok: true,
      skipped: result.skipped === true,
      contactId: result.contactId,
    });
  } catch (error) {
    console.error("[twilio voice] failed", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
