import { NextResponse } from "next/server";
import { leadIsCallable } from "@/lib/dialer";
import { requireDialerSession } from "@/lib/dialer-auth";
import { ECONOMY_PROSPECT_RING_SECONDS } from "@/lib/dialer-economy";
import { releaseLeadReservation } from "@/lib/dialer-queue";
import { sql } from "@/lib/db";
import {
  absoluteCallbackUrl,
  assertTwilioConfigured,
  getTwilioRestClient,
} from "@/lib/twilio-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACTIVE_CALL_STATUSES = ["queued", "initiated", "ringing", "in-progress", "answered"];

export async function POST(request: Request) {
  const auth = await requireDialerSession(request);
  if (auth.response || !auth.user) return auth.response;
  const body = (await request.json().catch(() => ({}))) as { leadId?: string; callId?: string };
  if (!body.leadId || !body.callId || !/^[0-9a-f-]{36}$/i.test(body.callId)) {
    return NextResponse.json({ error: "Lead id and valid call id are required." }, { status: 400 });
  }

  const config = assertTwilioConfigured();
  const client = getTwilioRestClient();
  if (!client) return NextResponse.json({ error: "Twilio REST credentials are not configured." }, { status: 503 });

  const allowed = await leadIsCallable(body.leadId);
  if (!allowed.ok) return NextResponse.json({ error: allowed.error }, { status: 409 });
  if (String(allowed.lead.reserved_by || "") !== auth.user.id) {
    return NextResponse.json({ error: "Reserve this lead before dialing it." }, { status: 409 });
  }

  // The advisory gate and insert share one statement, so rapid double-clicks or
  // duplicate tabs cannot start two prospect calls for the same setter.
  const inserted = await sql`
    WITH stale AS (
      UPDATE dialer_calls SET
        status = 'canceled', ended_at = COALESCE(ended_at, CURRENT_TIMESTAMP),
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ${auth.user.id}
        AND status = ANY(ARRAY['queued', 'initiated', 'ringing'])
        AND started_at < CURRENT_TIMESTAMP - INTERVAL '5 minutes'
      RETURNING id
    ), gate AS (
      SELECT pg_try_advisory_xact_lock(hashtext(${auth.user.id})) AS acquired
    )
    INSERT INTO dialer_calls (
      id, lead_id, user_id, direction, from_number, to_number, status, metadata
    )
    SELECT
      ${body.callId}, ${body.leadId}, ${auth.user.id}, 'outbound',
      ${config.phoneNumber}, ${allowed.lead.phone_e164}, 'queued',
      ${JSON.stringify({ mode: "economy" })}::jsonb
    FROM gate
    WHERE gate.acquired
      AND (SELECT COUNT(*) FROM stale) >= 0
      AND NOT EXISTS (
        SELECT 1 FROM dialer_calls
        WHERE user_id = ${auth.user.id}
          AND id <> ${body.callId}
          AND status = ANY(${ACTIVE_CALL_STATUSES}::text[])
          AND started_at >= CURRENT_TIMESTAMP - INTERVAL '2 hours'
      )
    ON CONFLICT (id) DO NOTHING
    RETURNING id
  `;
  if (!inserted[0]) {
    return NextResponse.json(
      { error: "Finish the current call before starting another one." },
      { status: 409 },
    );
  }

  try {
    const call = await client.calls.create({
      to: String(allowed.lead.phone_e164),
      from: config.phoneNumber,
      url: absoluteCallbackUrl(
        request,
        `/api/twilio/economy-connect?callId=${encodeURIComponent(body.callId)}`,
      ),
      method: "POST",
      statusCallback: absoluteCallbackUrl(
        request,
        `/api/twilio/status?callId=${encodeURIComponent(body.callId)}`,
      ),
      statusCallbackMethod: "POST",
      statusCallbackEvent: ["initiated", "ringing", "answered", "completed"],
      timeout: ECONOMY_PROSPECT_RING_SECONDS,
    });
    await Promise.all([
      sql`
        UPDATE dialer_calls SET
          twilio_parent_call_sid = ${call.sid}, twilio_call_sid = ${call.sid},
          status = ${call.status || "queued"}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${body.callId}
      `,
      sql`
        UPDATE dialer_leads SET
          call_attempts = call_attempts + 1,
          last_call_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${body.leadId}
      `,
    ]);
    return NextResponse.json({ call: { id: body.callId, status: call.status || "queued" } });
  } catch (error) {
    await sql`
      UPDATE dialer_calls SET
        status = 'failed', disposition = 'failed', ended_at = CURRENT_TIMESTAMP,
        metadata = metadata || ${JSON.stringify({ startError: error instanceof Error ? error.message : "Twilio call creation failed" })}::jsonb,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${body.callId}
    `;
    await releaseLeadReservation({ userId: auth.user.id, leadId: body.leadId });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to start the Twilio call." },
      { status: 502 },
    );
  }
}

export async function GET(request: Request) {
  const auth = await requireDialerSession(request);
  if (auth.response || !auth.user) return auth.response;
  const callId = new URL(request.url).searchParams.get("callId");
  if (!callId) return NextResponse.json({ error: "Call id is required." }, { status: 400 });
  const rows = await sql`
    SELECT id, status, disposition, answered_at, ended_at
    FROM dialer_calls
    WHERE id = ${callId}
      AND (user_id = ${auth.user.id} OR ${auth.user.role} = 'owner')
    LIMIT 1
  `;
  if (!rows[0]) return NextResponse.json({ error: "Call not found." }, { status: 404 });
  return NextResponse.json({ call: rows[0] }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: Request) {
  const auth = await requireDialerSession(request);
  if (auth.response || !auth.user) return auth.response;
  const body = (await request.json().catch(() => ({}))) as { callId?: string };
  if (!body.callId) return NextResponse.json({ error: "Call id is required." }, { status: 400 });
  const rows = await sql`
    SELECT id, lead_id, twilio_parent_call_sid, status
    FROM dialer_calls
    WHERE id = ${body.callId}
      AND (user_id = ${auth.user.id} OR ${auth.user.role} = 'owner')
    LIMIT 1
  `;
  const call = rows[0];
  if (!call) return NextResponse.json({ error: "Call not found." }, { status: 404 });
  const client = getTwilioRestClient();
  if (client && call.twilio_parent_call_sid && ACTIVE_CALL_STATUSES.includes(String(call.status))) {
    await client.calls(String(call.twilio_parent_call_sid)).update({ status: "completed" }).catch(() => undefined);
  }
  await sql`
    UPDATE dialer_calls SET
      status = 'canceled', disposition = COALESCE(disposition, 'no_answer'),
      ended_at = COALESCE(ended_at, CURRENT_TIMESTAMP), updated_at = CURRENT_TIMESTAMP
    WHERE id = ${body.callId}
  `;
  if (call.lead_id) {
    await sql`
      UPDATE dialer_leads SET
        status = 'try_again', disposition = 'no_answer',
        next_call_at = CURRENT_TIMESTAMP + INTERVAL '4 hours',
        reserved_by = CASE WHEN reserved_by = ${auth.user.id} THEN NULL ELSE reserved_by END,
        reserved_at = CASE WHEN reserved_by = ${auth.user.id} THEN NULL ELSE reserved_at END,
        reservation_expires_at = CASE WHEN reserved_by = ${auth.user.id} THEN NULL ELSE reservation_expires_at END,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${call.lead_id}
    `;
  }
  return NextResponse.json({ canceled: true });
}
