import assert from "node:assert/strict";
import test from "node:test";

import {
  ECONOMY_AGENT_BRIDGE_SECONDS,
  ECONOMY_PROSPECT_RING_SECONDS,
  isDialerRecordingEnabled,
  isEconomyIncomingCall,
  spokenPhoneNumber,
} from "../src/lib/dialer-economy.ts";

test("economy dialing keeps a short agent bridge and a normal prospect ring window", () => {
  assert.equal(ECONOMY_AGENT_BRIDGE_SECONDS, 5);
  assert.equal(ECONOMY_PROSPECT_RING_SECONDS, 30);
});

test("recording is enabled by default but can be explicitly disabled", () => {
  assert.equal(isDialerRecordingEnabled(undefined), true);
  assert.equal(isDialerRecordingEnabled({}), true);
  assert.equal(isDialerRecordingEnabled({ recordingEnabled: false }), false);
  assert.equal(isDialerRecordingEnabled({ recordingEnabled: true }), true);
});

test("only the matching economy bridge is accepted", () => {
  const expected = "7c39dd45-5da8-4e42-8f2b-4f314c7d1fe3";
  assert.equal(isEconomyIncomingCall(new Map([
    ["economy", "true"],
    ["dialerCallId", expected],
  ]), expected), true);
  assert.equal(isEconomyIncomingCall(new Map([
    ["economy", "true"],
    ["dialerCallId", "another-call"],
  ]), expected), false);
  assert.equal(isEconomyIncomingCall(new Map([["dialerCallId", expected]]), expected), false);
  assert.equal(isEconomyIncomingCall(new Map([
    ["economy", "true"],
    ["dialerCallId", expected],
  ]), null), false);
});

test("fallback speech separates phone digits", () => {
  assert.equal(spokenPhoneNumber("+1 (305) 555-0199"), "1 3 0 5 5 5 5 0 1 9 9");
});
