export const COMMERCIAL_PARTNERSHIPS_OFFER_VERSION = "commercial-partnerships-2026-v2";
export const COMMERCIAL_PARTNERSHIPS_AGREEMENT_VERSION = "commercial-partnerships-service-agreement-v2";
export const B2B_CURRENCY = "usd";

export type B2BTierId = "tier-1" | "tier-2" | "top-tier";
export type CheckoutB2BTierId = B2BTierId;

export type B2BTier = {
  id: B2BTierId;
  name: string;
  totalPriceCents: number;
  targetAccountCount: number;
  includesContractOpportunities: boolean;
  includesPreventativeMaintenanceOpportunities: boolean;
  checkoutEnabled: boolean;
  startPaymentCents: number | null;
  completionFeeCents: number | null;
  completionJobCount: number | null;
};

export const B2B_TIERS: Record<B2BTierId, B2BTier> = {
  "tier-1": {
    id: "tier-1",
    name: "Tier 1",
    totalPriceCents: 400000,
    targetAccountCount: 3,
    includesContractOpportunities: false,
    includesPreventativeMaintenanceOpportunities: false,
    checkoutEnabled: true,
    startPaymentCents: 200000,
    completionFeeCents: 200000,
    completionJobCount: 3,
  },
  "tier-2": {
    id: "tier-2",
    name: "Tier 2",
    totalPriceCents: 750000,
    targetAccountCount: 5,
    includesContractOpportunities: true,
    includesPreventativeMaintenanceOpportunities: false,
    checkoutEnabled: true,
    startPaymentCents: 350000,
    completionFeeCents: 400000,
    completionJobCount: 5,
  },
  "top-tier": {
    id: "top-tier",
    name: "Top Tier",
    totalPriceCents: 1500000,
    targetAccountCount: 8,
    includesContractOpportunities: true,
    includesPreventativeMaintenanceOpportunities: true,
    checkoutEnabled: true,
    startPaymentCents: 750000,
    completionFeeCents: 750000,
    completionJobCount: 8,
  },
};

export type B2BCustomerDetails = {
  name: string;
  company: string;
  email: string;
  phone: string;
  trade?: string;
  serviceArea?: string;
  scopeLimits?: string;
  tierId?: CheckoutB2BTierId;
};

export type B2BOrderSnapshot = {
  offerVersion: string;
  agreementVersion: string;
  currency: typeof B2B_CURRENCY;
  product: "commercial-partnerships";
  tierId: CheckoutB2BTierId;
  tierName: string;
  packageName: string;
  totalPriceCents: number;
  dueTodayCents: number;
  completionFeeCents: number;
  completionJobCount: number;
  targetAccountCount: number;
  includesContractOpportunities: boolean;
  includesPreventativeMaintenanceOpportunities: boolean;
  paymentMode: "milestone-start";
  termsSummary: {
    totalFee: string;
    dueToday: string;
    completionFee: string;
    onboardedDefinition: string;
    jobDefinition: string;
    guarantee: string;
    dayOneRule: string;
    updates: string;
    noJobGuarantee: string;
  };
};

export function isCheckoutB2BTierId(value: unknown): value is CheckoutB2BTierId {
  return value === "tier-1" || value === "tier-2" || value === "top-tier";
}

export function parseCheckoutB2BTierId(value: unknown): CheckoutB2BTierId {
  if (value === "top-tier") return "top-tier";
  return value === "tier-2" ? "tier-2" : "tier-1";
}

export function calculateCommercialPartnershipsOrder(
  tierId: CheckoutB2BTierId = "tier-1"
): B2BOrderSnapshot {
  const tier = B2B_TIERS[tierId];
  if (
    !tier.checkoutEnabled ||
    tier.startPaymentCents === null ||
    tier.completionFeeCents === null ||
    tier.completionJobCount === null
  ) {
    throw new Error("This Intent B2B tier does not have complete checkout terms.");
  }

  const startPayment = formatUsd(tier.startPaymentCents);
  const completionPayment = formatUsd(tier.completionFeeCents);

  return {
    offerVersion: COMMERCIAL_PARTNERSHIPS_OFFER_VERSION,
    agreementVersion: COMMERCIAL_PARTNERSHIPS_AGREEMENT_VERSION,
    currency: B2B_CURRENCY,
    product: "commercial-partnerships",
    tierId,
    tierName: tier.name,
    packageName: `${tier.name} Commercial Partnerships`,
    totalPriceCents: tier.totalPriceCents,
    dueTodayCents: tier.startPaymentCents,
    completionFeeCents: tier.completionFeeCents,
    completionJobCount: tier.completionJobCount,
    targetAccountCount: tier.targetAccountCount,
    includesContractOpportunities: tier.includesContractOpportunities,
    includesPreventativeMaintenanceOpportunities:
      tier.includesPreventativeMaintenanceOpportunities,
    paymentMode: "milestone-start",
    termsSummary: {
      totalFee: `${formatUsd(tier.totalPriceCents)} total fee`,
      dueToday: `${startPayment} start payment due on signing, before outreach begins`,
      completionFee: `${completionPayment} completion payment due when the ${ordinal(tier.completionJobCount)} qualifying job is dispatched in writing`,
      onboardedDefinition:
        "Vendor packet approved in writing; COI, W-9, and license accepted; named dispatch or operations contact confirmed; and work-order route known.",
      jobDefinition:
        "A job counts when a delivered account dispatches it in writing. Jobs are counted in total across all delivered accounts, whether the client runs the job, is too busy, prices too high, or misses the call.",
      guarantee:
        `30-Day Trajectory Guarantee: full ${startPayment} start payment refunded if by Day 30 client does not have at least 1 account Onboarded plus 1 in active onboarding, or 2 accounts Onboarded.`,
      dayOneRule:
        "Day 1 is the first business day after the start payment clears and the client provides COI, W-9, license, and rate sheet. Client-caused delays extend the period day for day.",
      updates: "Weekly written updates provided every Friday.",
      noJobGuarantee:
        "A job is a completion-payment trigger, not a guaranteed outcome by a specific date. The guarantee is limited to the stated 30-day onboarding trajectory.",
    },
  };
}

export function ordinal(value: number) {
  const mod100 = value % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
  if (value % 10 === 1) return `${value}st`;
  if (value % 10 === 2) return `${value}nd`;
  if (value % 10 === 3) return `${value}rd`;
  return `${value}th`;
}

function formatUsd(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
