import assert from "node:assert/strict";
import test from "node:test";

import { dialerLeadListUrl } from "../src/lib/dialer-lead-query.ts";

test("active dialer filters request the active lead collection", () => {
  assert.equal(dialerLeadListUrl("all"), "/api/dialer/leads?limit=1000");
  assert.equal(dialerLeadListUrl("to_call"), "/api/dialer/leads?limit=1000");
});

test("the archived filter requests archived leads from the API", () => {
  assert.equal(
    dialerLeadListUrl("archived"),
    "/api/dialer/leads?limit=1000&status=archived",
  );
});

test("the requested page size is configurable", () => {
  assert.equal(dialerLeadListUrl("archived", 250), "/api/dialer/leads?limit=250&status=archived");
});
