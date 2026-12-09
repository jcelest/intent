import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/sections/footer";
import { Header } from "@/components/sections/header";
import { InquiryFormSection } from "@/components/sections/inquiry-form-section";
import { B2BOpportunityDemo } from "@/components/sections/b2b-opportunity-demo";
import { B2B_TIERS, ordinal } from "@/lib/b2b-offer";
import { BRAND_NAME, SITE_URL } from "@/lib/seo";
import { formatCurrency } from "@/lib/utils";

const CALL_TARGET = "#request-call";

const processSteps = [
  {
    title: "Define the work you want.",
    description:
      "Intent's commercial partnerships team works with the business owner to define territory, trade, crew capacity, and which jobs or accounts are worth pursuing.",
  },
  {
    title: "Get in front of the buyer.",
    description:
      "Our team handles outreach and follow-up, identifies who assigns the work, and confirms whether the buyer is accepting vendors or bids.",
  },
  {
    title: "Complete vendor onboarding.",
    description:
      "Intent coordinates the vendor process and clarifies what the buyer expects. The contractor approves pricing, submits bids when required, and delivers the work.",
  },
];

const description =
  "Intent B2B helps trade contractors pursue commercial accounts through buyer research, outreach, follow-up, and vendor onboarding support.";

const checkoutTiers = [
  B2B_TIERS["tier-1"],
  B2B_TIERS["tier-2"],
  B2B_TIERS["top-tier"],
];

const faqs = [
  {
    question: "When does a commercial account count?",
    answer:
      "An account counts only when it is Onboarded: its vendor packet is approved in writing; its COI, W-9, and license are accepted; a named dispatch or operations contact is confirmed; and its work-order route is known. A portal login by itself does not count.",
  },
  {
    question: "What counts as a job?",
    answer:
      "A job counts when a delivered account dispatches it in writing. Jobs are counted in total across all delivered accounts. A dispatched job counts whether the client runs it, is too busy, prices too high, or misses the call.",
  },
  {
    question: "Is a job guaranteed by a specific date?",
    answer:
      "No. A job is a completion-payment trigger, not a guaranteed outcome by a specific date. The guarantee applies only to the 30-day onboarding trajectory.",
  },
  {
    question: "What does In Active Onboarding mean?",
    answer:
      "The account's packet has reached a named decision maker who confirmed receipt or next steps in writing, or the account's portal review, vendor review, or site-walk process is actively underway.",
  },
  {
    question: "What are contract and preventative maintenance opportunities?",
    answer:
      "They are opportunities matched to the client's agreed scope. They are not guaranteed awards, signed agreements, jobs, or revenue.",
  },
];

export const metadata: Metadata = {
  title: { absolute: "Intent B2B | Commercial Accounts for Trade Contractors" },
  description,
  alternates: { canonical: `${SITE_URL}/b2b` },
  openGraph: {
    title: "Intent B2B | Commercial Accounts for Trade Contractors",
    description,
    url: `${SITE_URL}/b2b`,
    siteName: BRAND_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Intent B2B by Intent Revenue",
      },
    ],
  },
};

function CallLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href={CALL_TARGET}
      className={`inline-flex min-h-14 items-center justify-center rounded-lg bg-accent px-7 py-4 text-center text-base font-semibold text-oled shadow-[0_0_28px_rgba(34,211,238,0.22)] transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-oled ${className}`}
    >
      Request a 10-minute call
    </Link>
  );
}

export default function B2BPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <Header />
      <main className="pt-16">
        <section className="relative px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8 lg:pb-24 lg:pt-28">
          <div aria-hidden="true" className="absolute left-1/2 top-0 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative mx-auto max-w-5xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-accent sm:text-sm">Intent B2B</p>
            <h1 className="mx-auto mt-5 max-w-4xl text-balance text-4xl font-semibold leading-[1.04] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              Build commercial accounts that can send repeat work.
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-balance text-lg leading-8 text-slate-300 sm:text-xl">
              We find buyers in your service area, reach the people who assign the work, and handle outreach, follow-up, and vendor onboarding for your business.
            </p>
            <div className="mt-9 flex justify-center"><CallLink className="w-full sm:w-auto" /></div>
          </div>
        </section>

        <B2BOpportunityDemo />

        <section aria-labelledby="process-heading" className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-accent sm:text-sm">The service</p>
              <h2 id="process-heading" className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">A focused path to the right commercial buyer.</h2>
              <p className="mt-5 text-lg leading-8 text-slate-300">For qualified HVAC, plumbing, electrical, roofing, painting, landscaping, and other trade contractors.</p>
            </div>
            <ol className="mt-12 grid gap-5 lg:grid-cols-3">
              {processSteps.map((step, index) => (
                <li key={step.title} className="rounded-2xl border border-border bg-card/80 p-6 sm:p-7">
                  <span className="font-mono text-sm font-semibold text-accent">0{index + 1}</span>
                  <h3 className="mt-7 text-xl font-semibold text-white sm:text-2xl">{step.title}</h3>
                  <p className="mt-4 leading-7 text-slate-300">{step.description}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm leading-6 text-slate-400">Contact lists, research methods, and outreach scripts stay private.</p>
          </div>
        </section>

        <section aria-labelledby="offer-heading" className="border-y border-border bg-card/60 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-accent sm:text-sm">The offer</p>
              <h2 id="offer-heading" className="mt-4 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">Choose the commercial growth scope that fits your business.</h2>
              <p className="mt-4 text-lg leading-8 text-slate-300">Every tier includes focused account research, outreach, follow-up, vendor onboarding, Friday updates, and the 30-day onboarding trajectory guarantee.</p>
            </div>

            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {checkoutTiers.map((tier) => (
                <article key={tier.id} className="flex flex-col rounded-2xl border border-accent/25 bg-black/35 p-6 sm:p-7">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">{tier.name}</p>
                  <h3 className="mt-3 text-4xl font-semibold text-white">{formatCurrency(tier.totalPriceCents)}</h3>
                  <ul className="mt-6 space-y-3 text-sm leading-6 text-slate-300">
                    <li>{tier.targetAccountCount} commercial accounts</li>
                    {tier.includesContractOpportunities ? <li>Contract opportunities</li> : null}
                    {tier.includesPreventativeMaintenanceOpportunities ? <li>Preventative maintenance opportunities</li> : null}
                    <li>{formatCurrency(tier.startPaymentCents!)} up front</li>
                    <li>{formatCurrency(tier.completionFeeCents!)} when the {ordinal(tier.completionJobCount!)} qualifying job is dispatched in writing</li>
                  </ul>
                  <Link href={`/b2b/begin?tier=${tier.id}`} className="mt-8 inline-flex min-h-12 items-center justify-center rounded-lg bg-accent px-5 py-3 text-center text-sm font-semibold text-oled transition hover:bg-cyan-300">Choose {tier.name}</Link>
                </article>
              ))}

            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <article className="rounded-2xl border border-border bg-black/25 p-6">
                <h3 className="text-lg font-semibold text-white">What makes an account delivered</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">An account is delivered only when it is Onboarded under all four conditions: written vendor-packet approval; accepted COI, W-9, and license; a named dispatch or operations contact; and a known work-order route.</p>
              </article>
              <article className="rounded-2xl border border-border bg-black/25 p-6">
                <h3 className="text-lg font-semibold text-white">What triggers the balance</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">A job counts when a delivered account dispatches it in writing. Jobs count in total across all delivered accounts, whether the client runs the job, is too busy, prices too high, or misses the call.</p>
              </article>
            </div>

            <article className="mt-5 rounded-2xl border border-accent/25 bg-accent/[0.06] p-6 sm:p-7">
              <h3 className="text-xl font-semibold text-white">30-Day Trajectory Guarantee</h3>
              <p className="mt-3 leading-7 text-slate-300">Day 1 is the first business day after the start payment clears and the client provides its COI, W-9, license, and rate sheet. By Day 30, the client must have at least one account Onboarded plus one In Active Onboarding, or two accounts Onboarded. If neither is true, the client may elect a full refund of the start payment. Client-caused delays extend the period day for day.</p>
              <p className="mt-3 text-sm leading-6 text-slate-400">A job is a payment trigger, not a guaranteed outcome by a specific date. The guarantee is limited to the 30-day onboarding trajectory.</p>
            </article>
          </div>
        </section>

        <section aria-labelledby="faq-heading" className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-accent">Clear terms</p>
            <h2 id="faq-heading" className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">Intent B2B questions</h2>
            <div className="mt-10 divide-y divide-border rounded-2xl border border-border bg-card/60 px-6 sm:px-8">
              {faqs.map((faq) => (
                <article key={faq.question} className="py-6">
                  <h3 className="text-lg font-semibold text-white">{faq.question}</h3>
                  <p className="mt-3 leading-7 text-slate-300">{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-accent sm:text-sm">Your next account</p>
            <h2 className="mt-5 text-balance text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">What kind of account would you want two more of?</h2>
            <div className="mt-9 flex justify-center"><CallLink className="w-full sm:w-auto" /></div>
          </div>
        </section>

        <InquiryFormSection id="request-call" mode="b2b" />
      </main>
      <Footer />
    </div>
  );
}
