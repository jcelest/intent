import assert from "node:assert/strict";
import test from "node:test";

import { sortLeadsByLastCall } from "../src/lib/dialer-lead-sort.ts";

const leads = [
  { id: "never", last_call_at: null },
  { id: "middle", last_call_at: "2026-05-10T14:00:00.000Z" },
  { id: "newest", last_call_at: "2026-12-01T09:00:00.000Z" },
  { id: "oldest", last_call_at: "2025-01-15T18:30:00.000Z" },
  { id: "invalid", last_call_at: "not-a-date" },
];

test("sorts most recently called leads first", () => {
  assert.deepEqual(
    sortLeadsByLastCall(leads, "desc").map((lead) => lead.id),
    ["newest", "middle", "oldest", "never", "invalid"],
  );
});

test("sorts oldest called leads first", () => {
  assert.deepEqual(
    sortLeadsByLastCall(leads, "asc").map((lead) => lead.id),
    ["oldest", "middle", "newest", "never", "invalid"],
  );
});

test("keeps equal timestamps stable", () => {
  const tied = [
    { id: "first", last_call_at: "2026-10-01T10:00:00Z" },
    { id: "second", last_call_at: "2026-10-01T10:00:00Z" },
  ];
  assert.deepEqual(sortLeadsByLastCall(tied, "desc").map((lead) => lead.id), ["first", "second"]);
});
