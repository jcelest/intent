import assert from "node:assert/strict";
import test from "node:test";
import {
  B2B_DEMO_RESULT_LIMIT,
  getB2BDemoResults,
} from "../src/lib/b2b-opportunity-demo.ts";

test("the public opportunity demo never returns more than the configured limit", () => {
  const result = getB2BDemoResults("all", "all");
  assert.equal(result.results.length, B2B_DEMO_RESULT_LIMIT);
  assert.equal(result.limited, true);
  assert.ok(result.total > result.results.length);
});

test("trade and region filters are applied before the public result cap", () => {
  const result = getB2BDemoResults("roofing", "south");
  assert.ok(result.results.length > 0);
  assert.ok(result.results.every((record) => record.trade === "roofing" && record.region === "south"));
  assert.equal(result.total, result.results.length);
  assert.equal(result.limited, false);
});
