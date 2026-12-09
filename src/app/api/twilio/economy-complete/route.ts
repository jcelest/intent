import { NextResponse } from "next/server";
import { spokenPhoneNumber } from "@/lib/dialer-economy";
import { sql } from "@/lib/db";
import { getTwilioConfig, twilio, validateTwilioWebhook } from "@/lib/twilio-server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const form = await request.formData();
  const params = Object.fromEntries(Array.from(form.entries()).map(([key, value]) => [key, String(value)]));
  if (!validateTwilioWebhook(request, params)) return new NextResponse("Invalid signature", { status: 403 });
  const callId = new URL(request.url).searchParams.get("callId");
  if (!callId) return new NextResponse("Missing callId", { status: 400 });
  const response = new twilio.twiml.VoiceResponse();
  const dialStatus = params.DialCallStatus || "unknown";
  if (dialStatus === "completed") {
    response.hangup();
    return xml(response);
  }

  const rows = await sql`
    UPDATE dialer_calls SET
      disposition = COALESCE(disposition, 'failed'),
      metadata = metadata || ${JSON.stringify({ bridgeStatus: dialStatus })}::jsonb,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ${callId}
    RETURNING lead_id, user_id
  `;
  const call = rows[0];
  if (call?.lead_id) {
    await sql`
      UPDATE dialer_leads SET
        status = 'try_again', disposition = 'failed',
        next_call_at = CURRENT_TIMESTAMP + INTERVAL '4 hours',
        reserved_by = CASE WHEN reserved_by = ${call.user_id || null}::uuid THEN NULL ELSE reserved_by END,
        reserved_at = CASE WHEN reserved_by = ${call.user_id || null}::uuid THEN NULL ELSE reserved_at END,
        reservation_expires_at = CASE WHEN reserved_by = ${call.user_id || null}::uuid THEN NULL ELSE reservation_expires_at END,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${call.lead_id}
    `;
  }
  const config = getTwilioConfig();
  response.say(
    { voice: "alice" },
    `This is Intent Revenue. We were unable to connect you to our representative. You can return the call at ${spokenPhoneNumber(config.phoneNumber)}.`,
  );
  response.hangup();
  return xml(response);
}

function xml(response: InstanceType<typeof twilio.twiml.VoiceResponse>) {
  return new NextResponse(response.toString(), { headers: { "Content-Type": "text/xml; charset=utf-8" } });
}
