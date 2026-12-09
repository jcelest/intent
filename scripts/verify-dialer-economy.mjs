import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!databaseUrl) throw new Error("DATABASE_URL or POSTGRES_URL is required.");

const sql = neon(databaseUrl);
if (process.argv.includes("--enable-recording")) {
  await sql.query(`
    INSERT INTO dialer_settings (key, value)
    VALUES ('twilio', '{"recordingEnabled":true}'::jsonb)
    ON CONFLICT (key) DO UPDATE
      SET value = dialer_settings.value || '{"recordingEnabled":true}'::jsonb,
          updated_at = CURRENT_TIMESTAMP
  `);
}
if (process.argv.includes("--disable-recording")) {
  await sql.query(`
    INSERT INTO dialer_settings (key, value)
    VALUES ('twilio', '{"recordingEnabled":false}'::jsonb)
    ON CONFLICT (key) DO UPDATE
      SET value = dialer_settings.value || '{"recordingEnabled":false}'::jsonb,
          updated_at = CURRENT_TIMESTAMP
  `);
}

let reconciledStaleCalls = 0;
if (process.argv.includes("--clear-stale")) {
  const staleCalls = await sql.query(`
    UPDATE dialer_calls
    SET status = 'canceled', ended_at = COALESCE(ended_at, CURRENT_TIMESTAMP), updated_at = CURRENT_TIMESTAMP
    WHERE status = ANY(ARRAY['queued', 'initiated', 'ringing'])
      AND started_at < CURRENT_TIMESTAMP - INTERVAL '5 minutes'
    RETURNING id
  `);
  reconciledStaleCalls = staleCalls.length;
}

const [settings, activeCalls] = await Promise.all([
  sql.query(`
    SELECT COALESCE(value->>'recordingEnabled', 'missing') AS recording_enabled
    FROM dialer_settings
    WHERE key = 'twilio'
  `),
  sql.query(`
    SELECT id, status, direction, started_at, updated_at, twilio_parent_call_sid IS NOT NULL AS has_parent_sid
    FROM dialer_calls
    WHERE status = ANY(ARRAY['queued', 'initiated', 'ringing', 'in-progress', 'answered'])
      AND started_at >= CURRENT_TIMESTAMP - INTERVAL '2 hours'
    ORDER BY started_at DESC
  `),
]);

console.log(JSON.stringify({
  recordingEnabled: settings[0]?.recording_enabled ?? "missing",
  activeCalls: activeCalls.length,
  activeCallDetails: activeCalls,
  reconciledStaleCalls,
}));
