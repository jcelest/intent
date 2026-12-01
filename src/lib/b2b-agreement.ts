import {
  ordinal,
  type B2BCustomerDetails,
  type B2BOrderSnapshot,
} from "@/lib/b2b-offer";

export function commercialPartnershipsAgreementHtml(input: {
  details: B2BCustomerDetails;
  order: B2BOrderSnapshot;
}) {
  const { details, order } = input;

  const clientCompanyName = escapeHtml(details.company);
  const signerName = escapeHtml(details.name);
  const signerEmail = escapeHtml(details.email);
  const signerPhone = escapeHtml(details.phone);
  const serviceArea = escapeHtml(
    details.serviceArea || "the service area agreed in writing before outreach begins"
  );
  const tierName = escapeHtml(order.tierName);
  const targetAccountCount = order.targetAccountCount;
  const jobTriggerOrdinal = ordinal(order.completionJobCount);
  const startPayment = formatCurrency(order.dueTodayCents);
  const completionPayment = formatCurrency(order.completionFeeCents);
  const totalPrice = formatCurrency(order.totalPriceCents);
  const opportunityTypes = [
    order.includesContractOpportunities ? "contract opportunities" : null,
    order.includesPreventativeMaintenanceOpportunities
      ? "preventative maintenance opportunities"
      : null,
  ].filter(Boolean);
  const opportunityScope = opportunityTypes.length
    ? ` The campaign also includes ${opportunityTypes.join(
        " and "
      )} matched to Client's agreed scope. These are opportunities to pursue, not guaranteed awards, signed agreements, jobs, or revenue.`
    : "";

  const contactLine =
    signerName || signerEmail || signerPhone
      ? `<p style="margin-top: 6px; font-size: 13px; color: #475569;">Signer: ${signerName}${signerEmail ? ` | Email: ${signerEmail}` : ""}${signerPhone ? ` | Phone: ${signerPhone}` : ""}</p>`
      : "";

  return `<div style="font-family: Georgia, serif; color: #111; line-height: 1.55; max-width: 760px; margin: 0 auto; padding: 32px; background: white; border-radius: 8px;">
    <h1 style="font-size: 20px; font-weight: bold; margin-bottom: 20px;">Intent B2B ${tierName} Commercial Partnerships Service Agreement</h1>

    <p>This Agreement is between Intent Revenue ("Provider"), operated by Josh Celestin, Apopka, Florida, and ${clientCompanyName} ("Client"). Together, the "Parties."</p>

    <h2 style="font-size: 16px; font-weight: bold; margin-top: 24px; margin-bottom: 8px;">1. Service</h2>
    <p>Provider will run a Commercial Partnerships campaign for Client: building a target list of commercial accounts in ${serviceArea}, running outreach to those accounts, and managing Client's vendor onboarding with them end to end, including vendor packets, certificates of insurance, W-9, licensing, rate sheets, and portal setup.${opportunityScope}</p>
    <p>Target: ${targetAccountCount} commercial accounts. An account is delivered when it reaches Onboarded status under Section 3. Accounts beyond ${targetAccountCount} that result from the same outreach are Client's at no extra charge.</p>
    <p>This is not a lead sale. No leads are sold. A job is a payment trigger under Section 3, not a guaranteed outcome by a specific date.</p>

    <h2 style="font-size: 16px; font-weight: bold; margin-top: 24px; margin-bottom: 8px;">2. Fees</h2>
    <p>Total fee: ${totalPrice}, payable as:</p>
    <ul style="margin-top: 8px; margin-bottom: 8px; padding-left: 24px;">
      <li>${startPayment} start payment, due on signing, before outreach begins.</li>
      <li>${completionPayment} completion payment, due when the ${jobTriggerOrdinal} qualifying job is dispatched in writing under Section 3.</li>
    </ul>
    <p>The start payment is collected through Stripe at checkout and is treated as paid only after Stripe confirms successful payment. When the completion-payment trigger is met, Provider will issue a separate Stripe payment request or invoice for the completion payment. The completion payment is not an automatic recurring charge and will not be charged automatically unless Client separately authorizes that charge in writing.</p>
    <p>No retainer, no per-lead fees, and no other fees under this Agreement. Client is responsible for any failed-payment or bank-return fees charged directly by its bank or payment provider.</p>

    <h2 style="font-size: 16px; font-weight: bold; margin-top: 24px; margin-bottom: 8px;">3. Definitions</h2>
    <p><strong>Onboarded account.</strong> An account counts as Onboarded when all four are true:</p>
    <ol style="margin-top: 8px; margin-bottom: 8px; padding-left: 24px;">
      <li>The account has approved Client's vendor packet in writing.</li>
      <li>The account has accepted Client's certificate of insurance, W-9, and license.</li>
      <li>A named dispatch or operations contact at the account is confirmed.</li>
      <li>The account's work-order route is known: how work is sent, where invoices go, and who approves them.</li>
    </ol>
    <p>Registration on a platform or a portal login by itself does not count as Onboarded.</p>
    <p><strong>In Active Onboarding.</strong> An account counts as In Active Onboarding when its packet has been submitted to a named decision maker who has confirmed receipt or next steps in writing, or a portal invite, vendor review, or site walk is in motion through the account's own process.</p>
    <p><strong>Qualifying job and completion-payment trigger.</strong> A job counts when a delivered account dispatches it in writing. Jobs are counted in total across all delivered accounts. A dispatched job counts whether Client runs it, is too busy, prices too high, or misses the call. The completion payment is due when the ${jobTriggerOrdinal} qualifying job is dispatched in writing.</p>

    <h2 style="font-size: 16px; font-weight: bold; margin-top: 24px; margin-bottom: 8px;">4. 30-Day Trajectory Guarantee</h2>
    <p>Day 1 is the first business day after both: (a) the start payment has cleared, and (b) Client has provided the documents Provider needs to onboard Client (certificate of insurance, W-9, license, and rate sheet). If Client delays providing documents or signing an account's paperwork, the 30-day period extends by the same number of days of delay.</p>
    <p>By Day 30, Provider will have Client on a visibly positive trajectory, meaning either:</p>
    <ul style="margin-top: 8px; margin-bottom: 8px; padding-left: 24px;">
      <li>(a) at least 1 account Onboarded and at least 1 more account In Active Onboarding, or</li>
      <li>(b) at least 2 accounts Onboarded.</li>
    </ul>
    <p>If neither is true by Day 30, Client may elect a full refund of the ${startPayment} start payment, payable within 5 business days of Client's written election, and this Agreement ends with no completion payment due.</p>
    <p>If the test above is met, the guarantee is satisfied. The guarantee is limited to the 30-day onboarding trajectory and does not guarantee a job by a specific date.</p>
    <p>Provider will send Client a written update each Friday during the campaign listing decision makers reached, packets submitted, accounts In Active Onboarding, accounts Onboarded, and qualifying jobs dispatched, using the definitions in Section 3.</p>

    <h2 style="font-size: 16px; font-weight: bold; margin-top: 24px; margin-bottom: 8px;">5. Client Responsibilities</h2>
    <p>Client will: provide the documents in Section 4 promptly; respond to an account's signature or information requests within 2 business days; make a local representative available for any site walk an account requires in the service area; and perform any work an account sends to Client under Client's own terms with that account. Provider is not a party to work between Client and an account.</p>

    <h2 style="font-size: 16px; font-weight: bold; margin-top: 24px; margin-bottom: 8px;">6. Accounts Are Client's</h2>
    <p>Accounts landed under this Agreement are Client's accounts to keep, whether or not Client works with Provider again. Provider will not resell the same account placement to a competing company in Client's service area during this campaign.</p>

    <h2 style="font-size: 16px; font-weight: bold; margin-top: 24px; margin-bottom: 8px;">7. General</h2>
    <p>This is the entire agreement between the Parties for this campaign and replaces any earlier discussion of these terms. Changes must be in writing and signed by both Parties. Florida law governs this Agreement. Electronic signatures and copies of this Agreement are binding and valid as originals.</p>

    <p style="margin-top: 28px; margin-bottom: 16px;">____________________________________________________________</p>
    <p style="margin-bottom: 4px;">Provider: Intent Revenue</p>
    <p style="margin-top: 0; margin-bottom: 4px;">Signature: ______________________________ &nbsp;Date: __________</p>
    <p style="margin-top: 0; margin-bottom: 20px;">Josh Celestin</p>

    <p style="margin-bottom: 4px;">Client: ${clientCompanyName}</p>
    <p style="margin-top: 0; margin-bottom: 4px;">Signature: ______________________________ &nbsp;Date: __________</p>
    <p style="margin-top: 0; margin-bottom: 4px;">Name / Title: ___________________________</p>
    ${contactLine}
  </div>`;
}

function formatCurrency(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
