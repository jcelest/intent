export const DIALER_SYNC_INTERVAL_MS = 5 * 60_000;
export const DIALER_SYNC_IDLE_AFTER_MS = 5 * 60_000;
export const DIALER_FULL_SYNC_DEDUPE_MS = 15_000;

export type DialerSyncSnapshot = {
  totalLeads: number;
  leadRevision: string;
  overviewRevision: string;
};

export function dialerSyncFingerprint(snapshot: DialerSyncSnapshot) {
  return `${snapshot.totalLeads}:${snapshot.leadRevision}:${snapshot.overviewRevision}`;
}

export function shouldRunDialerBackgroundSync(input: {
  visible: boolean;
  focused: boolean;
  lastActivityAt: number;
  now: number;
}) {
  return input.visible
    && input.focused
    && input.now - input.lastActivityAt < DIALER_SYNC_IDLE_AFTER_MS;
}
