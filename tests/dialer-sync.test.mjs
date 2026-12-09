import assert from "node:assert/strict";
import test from "node:test";

import {
  DIALER_SYNC_IDLE_AFTER_MS,
  DIALER_SYNC_INTERVAL_MS,
  dialerSyncFingerprint,
  shouldRunDialerBackgroundSync,
} from "../src/lib/dialer-sync.ts";

test("background synchronization uses a free-tier-safe five-minute check", () => {
  assert.equal(DIALER_SYNC_INTERVAL_MS, 300_000);
});

test("background synchronization stops for hidden, unfocused, or idle tabs", () => {
  const now = 1_000_000;
  assert.equal(shouldRunDialerBackgroundSync({ now, lastActivityAt: now - 1_000, visible: true, focused: true }), true);
  assert.equal(shouldRunDialerBackgroundSync({ now, lastActivityAt: now - 1_000, visible: false, focused: true }), false);
  assert.equal(shouldRunDialerBackgroundSync({ now, lastActivityAt: now - 1_000, visible: true, focused: false }), false);
  assert.equal(shouldRunDialerBackgroundSync({ now, lastActivityAt: now - DIALER_SYNC_IDLE_AFTER_MS, visible: true, focused: true }), false);
});

test("the sync fingerprint changes for revisions or collection-size changes", () => {
  const initial = { totalLeads: 100, leadRevision: "lead-a", overviewRevision: "overview-a" };
  assert.equal(dialerSyncFingerprint(initial), dialerSyncFingerprint({ ...initial }));
  assert.notEqual(dialerSyncFingerprint(initial), dialerSyncFingerprint({ ...initial, totalLeads: 99 }));
  assert.notEqual(dialerSyncFingerprint(initial), dialerSyncFingerprint({ ...initial, leadRevision: "lead-b" }));
});
