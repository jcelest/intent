import { NextResponse } from "next/server";
import { ECONOMY_AGENT_BRIDGE_SECONDS, isDialerRecordingEnabled } from "@/lib/dialer-economy";
import { sql } from "@/lib/db";
import { absoluteCallbackUrl, assertTwilioConfigured, twilio, validateTwilioWebhook } from "@/lib/twilio-server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const form = await request.formData();
  const params = Object.fromEntries(Array.from(form.entries()).map(([key, value]) => [key, String(value)]));
  if (!validateTwilioWebhook(request, params)) return new NextResponse("Invalid signature", { status: 403 });
  const callId = new URL(request.url).searchParams.get("callId");
  if (!callId) return new NextResponse("Missing callId", { status: 400 });
  const config = assertTwilioConfigured();
  const rows = await sql`
    SELECT c.id, c.user_id, c.lead_id, c.status, s.value AS twilio_settings
    FROM dialer_calls c
    LEFT JOIN dialer_settings s ON s.key = 'twilio'
    WHERE c.id = ${callId} AND c.direction = 'outbound'
    LIMIT 1
  `;
  const call = rows[0];
  if (!call?.user_id) return new NextResponse("Call not found", { status: 404 });

  const response = new twilio.twiml.VoiceResponse();
  const recordingEnabled = isDialerRecordingEnabled(call.twilio_settings);
  const dial = response.dial({
    answerOnBridge: true,
    timeout: ECONOMY_AGENT_BRIDGE_SECONDS,
    action: absoluteCallbackUrl(
      request,
      `/api/twilio/economy-complete?callId=${encodeURIComponent(callId)}`,
    ),
    method: "POST",
    record: recordingEnabled ? "record-from-answer-dual" : undefined,
    recordingStatusCallback: recordingEnabled
      ? absoluteCallbackUrl(request, `/api/twilio/recording?callId=${encodeURIComponent(callId)}`)
      : undefined,
  });
  const client = dial.client({
    statusCallback: absoluteCallbackUrl(
      request,
      `/api/twilio/economy-client-status?callId=${encodeURIComponent(callId)}`,
    ),
    statusCallbackMethod: "POST",
    statusCallbackEvent: ["initiated", "ringing", "answered", "completed"],
  }, String(call.user_id));
  client.parameter({ name: "economy", value: "true" });
  client.parameter({ name: "dialerCallId", value: callId });
  client.parameter({ name: "leadId", value: String(call.lead_id || "") });
  client.parameter({ name: "callerNumber", value: config.phoneNumber });
  return xml(response);
}

function xml(response: InstanceType<typeof twilio.twiml.VoiceResponse>) {
  return new NextResponse(response.toString(), { headers: { "Content-Type": "text/xml; charset=utf-8" } });
}
