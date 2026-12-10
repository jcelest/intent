import assert from "node:assert/strict";
import test from "node:test";

import { dialerEasternDateValue, normalizeDialerAnalyticsDate } from "../src/lib/dialer-analytics.ts";

test("analytics dates use the dialer's Eastern business day", () => {
  assert.equal(dialerEasternDateValue(new Date("2026-12-10T04:30:00Z")), "2026-12-09");
  assert.equal(dialerEasternDateValue(new Date("2026-12-10T05:30:00Z")), "2026-12-10");
});

test("historical dates are preserved and invalid dates fall back safely", () => {
  const now = new Date("2026-12-10T16:00:00Z");
  assert.equal(normalizeDialerAnalyticsDate("2026-12-01", now), "2026-12-01");
  assert.equal(normalizeDialerAnalyticsDate("2026-13-40", now), "2026-12-10");
});
