import assert from "node:assert/strict";
import test from "node:test";
import { commercialPartnershipsAgreementHtml } from "../src/lib/b2b-agreement.ts";
import { calculateCommercialPartnershipsOrder } from "../src/lib/b2b-offer.ts";

const details = {
  name: "Test Signer",
  company: "Test Contractor LLC",
  email: "test@example.com",
  phone: "4075550100",
  serviceArea: "Orange County, Florida",
};

test("Tier 1 agreement uses job dispatch rather than onboarding as payment trigger", () => {
  const html = commercialPartnershipsAgreementHtml({
    details: { ...details, tierId: "tier-1" },
    order: calculateCommercialPartnershipsOrder("tier-1"),
  });
  assert.match(html, /\$2,000 completion payment/);
  assert.match(html, /3rd qualifying job is dispatched in writing/);
  assert.match(html, /Jobs are counted in total across all delivered accounts/);
  assert.doesNotMatch(html, /completion payment is due on Onboarded status/i);
  assert.doesNotMatch(html, /does not wait for/i);
});

test("Tier 2 agreement includes only opportunity-level contract language", () => {
  const html = commercialPartnershipsAgreementHtml({
    details: { ...details, tierId: "tier-2" },
    order: calculateCommercialPartnershipsOrder("tier-2"),
  });
  assert.match(html, /\$7,500/);
  assert.match(html, /\$3,500 start payment/);
  assert.match(html, /\$4,000 completion payment/);
  assert.match(html, /5th qualifying job is dispatched in writing/);
  assert.match(html, /contract opportunities/);
  assert.match(html, /not guaranteed awards, signed agreements, jobs, or revenue/);
});

test("Top Tier agreement includes opportunity-only maintenance scope and Stripe milestones", () => {
  const html = commercialPartnershipsAgreementHtml({
    details: { ...details, tierId: "top-tier" },
    order: calculateCommercialPartnershipsOrder("top-tier"),
  });
  assert.match(html, /\$15,000/);
  assert.match(html, /\$7,500 start payment/);
  assert.match(html, /\$7,500 completion payment/);
  assert.match(html, /8th qualifying job is dispatched in writing/);
  assert.match(html, /preventative maintenance opportunities/);
  assert.match(html, /not guaranteed awards, signed agreements, jobs, or revenue/);
  assert.match(html, /collected through Stripe at checkout/);
  assert.match(html, /separate Stripe payment request or invoice/);
  assert.match(html, /not an automatic recurring charge/);
});

test("agreement retains the locked onboarding guarantee and responsibilities", () => {
  const html = commercialPartnershipsAgreementHtml({
    details: { ...details, tierId: "tier-1" },
    order: calculateCommercialPartnershipsOrder("tier-1"),
  });
  assert.match(html, /at least 1 account Onboarded and at least 1 more account In Active Onboarding/);
  assert.match(html, /at least 2 accounts Onboarded/);
  assert.match(html, /first business day after both/);
  assert.match(html, /extends by the same number of days of delay/);
  assert.match(html, /written update each Friday/);
  assert.match(html, /respond to an account's signature or information requests within 2 business days/);
});
