import assert from "node:assert/strict";
import test from "node:test";

import { dialerLeadListUrl } from "../src/lib/dialer-lead-query.ts";

test("active dialer filters request the active lead collection", () => {
  assert.equal(dialerLeadListUrl("all"), "/api/dialer/leads?limit=250");
  assert.equal(dialerLeadListUrl("to_call"), "/api/dialer/leads?limit=250");
});

test("the archived filter requests archived leads from the API", () => {
  assert.equal(
    dialerLeadListUrl("archived"),
    "/api/dialer/leads?limit=250&status=archived",
  );
});

test("the requested page size is configurable", () => {
  assert.equal(dialerLeadListUrl("archived", 250), "/api/dialer/leads?limit=250&status=archived");
});

test("additional pages use an explicit offset", () => {
  assert.equal(dialerLeadListUrl("all", 250, 250), "/api/dialer/leads?limit=250&offset=250");
});

test("assigned-to-me pagination is applied by the API", () => {
  assert.equal(
    dialerLeadListUrl("archived", 250, 500, "me"),
    "/api/dialer/leads?limit=250&offset=500&status=archived&assignee=me",
  );
});

test("the all-leads view does not add an assignee parameter", () => {
  assert.equal(
    dialerLeadListUrl("all", 250, 0, "all"),
    "/api/dialer/leads?limit=250",
  );
});
