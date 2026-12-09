import { NextResponse } from "next/server";
import { requireDialerSession } from "@/lib/dialer-auth";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireDialerSession(request);
  if (auth.response || !auth.user) return auth.response;

  // A background check returns one compact row. Full leads and overview data
  // are downloaded only when this fingerprint changes.
  const rows = await sql`
    SELECT
      COUNT(*) FILTER (
        WHERE ${auth.user.role} = 'owner'
          OR assigned_user_id = ${auth.user.id}
          OR assigned_user_id IS NULL
      )::int AS total_leads,
      COALESCE(MAX(updated_at) FILTER (
        WHERE ${auth.user.role} = 'owner'
          OR assigned_user_id = ${auth.user.id}
          OR assigned_user_id IS NULL
      ), TO_TIMESTAMP(0)) AS lead_revision,
      GREATEST(
        COALESCE(MAX(updated_at) FILTER (
          WHERE ${auth.user.role} = 'owner'
            OR assigned_user_id = ${auth.user.id}
            OR assigned_user_id IS NULL
        ), TO_TIMESTAMP(0)),
        COALESCE((SELECT MAX(updated_at) FROM dialer_calls
          WHERE ${auth.user.role} = 'owner' OR user_id = ${auth.user.id}), TO_TIMESTAMP(0)),
        COALESCE((SELECT MAX(updated_at) FROM dialer_tasks
          WHERE ${auth.user.role} = 'owner'
            OR assigned_user_id = ${auth.user.id}
            OR assigned_user_id IS NULL), TO_TIMESTAMP(0)),
        COALESCE((SELECT MAX(updated_at) FROM dialer_users WHERE active = TRUE), TO_TIMESTAMP(0))
      ) AS overview_revision
    FROM dialer_leads
  `;
  const state = rows[0] || {};

  return NextResponse.json(
    {
      totalLeads: Number(state.total_leads || 0),
      leadRevision: new Date(String(state.lead_revision || 0)).toISOString(),
      overviewRevision: new Date(String(state.overview_revision || 0)).toISOString(),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
