import type { Metadata } from "next";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { B2BBeginFlow } from "@/components/sections/b2b-begin-flow";
import { isStripeConfigured } from "@/lib/engagements";
import { BRAND_NAME, SITE_URL } from "@/lib/seo";
import {
  calculateCommercialPartnershipsOrder,
  isCheckoutB2BTierId,
} from "@/lib/b2b-offer";

export const metadata: Metadata = {
  title: "Commercial Partnerships Checkout | Intent B2B",
  description: `Confirm your selected Intent B2B Commercial Partnerships tier with ${BRAND_NAME}.`,
  alternates: { canonical: `${SITE_URL}/b2b/begin` },
  robots: { index: false, follow: false },
};

export default function B2BBeginPage({
  searchParams,
}: {
  searchParams: {
    company?: string;
    companyName?: string;
    c?: string;
    name?: string;
    signerName?: string;
    n?: string;
    email?: string;
    e?: string;
    phone?: string;
    p?: string;
    trade?: string;
    serviceArea?: string;
    counties?: string;
    scopeLimits?: string;
    tier?: string;
  };
}) {
  const initialCompany =
    searchParams.company || searchParams.companyName || searchParams.c || "";
  const initialName =
    searchParams.name || searchParams.signerName || searchParams.n || "";
  const initialEmail = searchParams.email || searchParams.e || "";
  const initialPhone = searchParams.phone || searchParams.p || "";
  const trade = searchParams.trade;
  const serviceArea = searchParams.serviceArea || searchParams.counties;
  const scopeLimits = searchParams.scopeLimits;
  const tierId = searchParams.tier
    ? (isCheckoutB2BTierId(searchParams.tier) ? searchParams.tier : null)
    : "tier-1";

  if (!tierId) {
    return (
      <div className="relative z-10 min-h-screen">
        <Header />
        <main className="px-4 pb-16 pt-32 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl rounded-2xl border border-amber-300/35 bg-card p-7 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">Checkout unavailable</p>
            <h1 className="mt-4 text-3xl font-semibold">That Intent B2B tier is not available.</h1>
            <p className="mt-4 leading-7 text-foreground/75">
              Return to the Intent B2B offer page and select one of the current tiers.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const order = calculateCommercialPartnershipsOrder(tierId);

  return (
    <div className="relative z-10 min-h-screen">
      <Header />
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Intent B2B
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-semibold tracking-tight">
            Commercial Partnerships
          </h1>
          <p className="mt-3 text-base text-foreground/75 leading-relaxed">
            {order.tierName}: {order.targetAccountCount} commercial accounts. {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(order.totalPriceCents / 100)} total, {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(order.dueTodayCents / 100)} start payment due today.
          </p>
        </div>
        <div className="mt-10">
          <B2BBeginFlow
            initialValues={{
              company: initialCompany,
              name: initialName,
              email: initialEmail,
              phone: initialPhone,
              trade,
              serviceArea,
              scopeLimits,
              tierId,
            }}
            stripeReady={isStripeConfigured()}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
