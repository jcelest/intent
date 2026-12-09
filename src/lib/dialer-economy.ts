export const ECONOMY_PROSPECT_RING_SECONDS = 30;
export const ECONOMY_AGENT_BRIDGE_SECONDS = 5;
export const ECONOMY_STATUS_POLL_MS = 4_000;

export function isDialerRecordingEnabled(value: unknown) {
  if (!value || typeof value !== "object") return true;
  return (value as { recordingEnabled?: unknown }).recordingEnabled !== false;
}

export function isEconomyIncomingCall(
  customParameters: ReadonlyMap<string, string>,
  expectedCallId: string | null,
) {
  return customParameters.get("economy") === "true"
    && Boolean(expectedCallId)
    && customParameters.get("dialerCallId") === expectedCallId;
}

export function spokenPhoneNumber(value: string) {
  return value.replace(/\D/g, "").split("").join(" ");
}
