import assert from "node:assert/strict";
import test from "node:test";
import {
  B2B_TIERS,
  calculateCommercialPartnershipsOrder,
  isCheckoutB2BTierId,
} from "../src/lib/b2b-offer.ts";

test("Tier 1 uses the third dispatched job as its completion trigger", () => {
  const order = calculateCommercialPartnershipsOrder("tier-1");
  assert.equal(order.totalPriceCents, 400000);
  assert.equal(order.dueTodayCents, 200000);
  assert.equal(order.completionFeeCents, 200000);
  assert.equal(order.targetAccountCount, 3);
  assert.equal(order.completionJobCount, 3);
  assert.match(order.termsSummary.completionFee, /3rd qualifying job/);
  assert.doesNotMatch(order.termsSummary.completionFee, /Onboarded status/);
});

test("Tier 2 includes contract opportunities and uses the fifth dispatched job", () => {
  const order = calculateCommercialPartnershipsOrder("tier-2");
  assert.equal(order.totalPriceCents, 750000);
  assert.equal(order.dueTodayCents, 350000);
  assert.equal(order.completionFeeCents, 400000);
  assert.equal(order.targetAccountCount, 5);
  assert.equal(order.completionJobCount, 5);
  assert.equal(order.includesContractOpportunities, true);
  assert.match(order.termsSummary.completionFee, /5th qualifying job/);
});

test("Top Tier uses a $7,500 deposit and the eighth dispatched job", () => {
  const tier = B2B_TIERS["top-tier"];
  assert.equal(tier.totalPriceCents, 1500000);
  assert.equal(tier.targetAccountCount, 8);
  assert.equal(tier.includesContractOpportunities, true);
  assert.equal(tier.includesPreventativeMaintenanceOpportunities, true);
  assert.equal(tier.checkoutEnabled, true);
  assert.equal(tier.startPaymentCents, 750000);
  assert.equal(tier.completionFeeCents, 750000);
  assert.equal(tier.completionJobCount, 8);
  assert.equal(isCheckoutB2BTierId("top-tier"), true);

  const order = calculateCommercialPartnershipsOrder("top-tier");
  assert.equal(order.dueTodayCents, 750000);
  assert.equal(order.completionFeeCents, 750000);
  assert.equal(order.completionJobCount, 8);
  assert.equal(order.includesPreventativeMaintenanceOpportunities, true);
  assert.match(order.termsSummary.completionFee, /8th qualifying job/);
});

test("job definition counts written dispatches across delivered accounts", () => {
  const order = calculateCommercialPartnershipsOrder("tier-1");
  assert.match(order.termsSummary.jobDefinition, /dispatches it in writing/);
  assert.match(order.termsSummary.jobDefinition, /total across all delivered accounts/);
  assert.match(order.termsSummary.jobDefinition, /too busy/);
  assert.match(order.termsSummary.jobDefinition, /prices too high/);
  assert.match(order.termsSummary.jobDefinition, /misses the call/);
});
