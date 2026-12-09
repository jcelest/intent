import { NextResponse } from "next/server";
import { requireDialerSession } from "@/lib/dialer-auth";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireDialerSession(request);
  if (auth.response || !auth.user) return auth.response;
  const url = new URL(request.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 100), 1), 250);
  const scope = url.searchParams.get("scope");
  const repId = url.searchParams.get("repId");

  const filterByMine = scope === "mine" && auth.user.role !== "owner";
  const targetUserId = repId ? repId : filterByMine ? auth.user.id : null;

  const calls = targetUserId
    ? await sql`
        SELECT
          c.id, c.lead_id, c.user_id, c.direction, c.from_number, c.to_number,
          c.twilio_parent_call_sid, c.twilio_call_sid, c.status, c.disposition,
          c.notes, c.started_at, c.answered_at, c.ended_at, c.duration_seconds,
          c.recording_sid, c.recording_url, c.callback_sequence, c.created_at, c.updated_at,
          u.display_name AS user_name,
          u.role AS user_role,
          l.first_name,
          l.last_name,
          l.company,
          l.city,
          l.state,
          COALESCE(
            NULLIF(l.metadata->>'business_owner', ''),
            NULLIF(l.metadata->>'owner_name', ''),
            NULLIF(l.metadata->>'raw_contractor_name', ''),
            NULLIF(l.metadata->>'contractor_name', ''),
            NULLIF(l.metadata->>'licensee_owner', ''),
            NULLIF(l.metadata->>'contact', '')
          ) AS business_owner,
          l.notes AS lead_notes,
          l.phone_e164 AS lead_phone
        FROM dialer_calls c
        LEFT JOIN dialer_users u ON u.id = c.user_id
        LEFT JOIN dialer_leads l ON l.id = c.lead_id
        WHERE c.user_id = ${targetUserId}
        ORDER BY c.started_at DESC LIMIT ${limit}
      `
    : await sql`
        SELECT
          c.id, c.lead_id, c.user_id, c.direction, c.from_number, c.to_number,
          c.twilio_parent_call_sid, c.twilio_call_sid, c.status, c.disposition,
          c.notes, c.started_at, c.answered_at, c.ended_at, c.duration_seconds,
          c.recording_sid, c.recording_url, c.callback_sequence, c.created_at, c.updated_at,
          u.display_name AS user_name,
          u.role AS user_role,
          l.first_name,
          l.last_name,
          l.company,
          l.city,
          l.state,
          COALESCE(
            NULLIF(l.metadata->>'business_owner', ''),
            NULLIF(l.metadata->>'owner_name', ''),
            NULLIF(l.metadata->>'raw_contractor_name', ''),
            NULLIF(l.metadata->>'contractor_name', ''),
            NULLIF(l.metadata->>'licensee_owner', ''),
            NULLIF(l.metadata->>'contact', '')
          ) AS business_owner,
          l.notes AS lead_notes,
          l.phone_e164 AS lead_phone
        FROM dialer_calls c
        LEFT JOIN dialer_users u ON u.id = c.user_id
        LEFT JOIN dialer_leads l ON l.id = c.lead_id
        ORDER BY c.started_at DESC LIMIT ${limit}
      `;
  return NextResponse.json({ calls });
}
