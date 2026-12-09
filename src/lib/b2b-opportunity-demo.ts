export const B2B_DEMO_RESULT_LIMIT = 5;

export type B2BDemoTrade = "all" | "hvac" | "plumbing" | "roofing" | "electrical";
export type B2BDemoRegion = "all" | "central" | "gulf" | "south" | "north";

export type B2BDemoOpportunity = {
  id: string;
  title: string;
  buyerType: string;
  city: string;
  county: string;
  trade: Exclude<B2BDemoTrade, "all">;
  region: Exclude<B2BDemoRegion, "all">;
  opportunityType: "Vendor onboarding" | "Preventive maintenance" | "Solicitation" | "Contract timing";
  timing: string;
  summary: string;
  coordinates: [number, number];
};

export const B2B_DEMO_OPPORTUNITIES: B2BDemoOpportunity[] = [
  {
    id: "central-hvac-portfolio",
    title: "Multifamily HVAC maintenance portfolio",
    buyerType: "Property management group",
    city: "Orlando",
    county: "Orange County",
    trade: "hvac",
    region: "central",
    opportunityType: "Preventive maintenance",
    timing: "Illustrative annual service cycle",
    summary: "A portfolio-style account where vendor qualification and recurring maintenance coverage may matter more than a single project bid.",
    coordinates: [-81.3792, 28.5383],
  },
  {
    id: "central-electrical-facilities",
    title: "Commercial facility electrical upgrades",
    buyerType: "Facilities operator",
    city: "Lakeland",
    county: "Polk County",
    trade: "electrical",
    region: "central",
    opportunityType: "Contract timing",
    timing: "Illustrative planning window",
    summary: "A facilities account signal combining a defined service territory with a potential capital-improvement planning window.",
    coordinates: [-81.9498, 28.0395],
  },
  {
    id: "gulf-roofing-solicitation",
    title: "Roof replacement solicitation",
    buyerType: "Commercial property owner",
    city: "Tampa",
    county: "Hillsborough County",
    trade: "roofing",
    region: "gulf",
    opportunityType: "Solicitation",
    timing: "Illustrative bid window",
    summary: "A sample procurement-style record showing how a contractor could prioritize a documented scope and response deadline.",
    coordinates: [-82.4572, 27.9506],
  },
  {
    id: "gulf-hvac-vendor",
    title: "Regional HVAC vendor qualification",
    buyerType: "Community association manager",
    city: "Sarasota",
    county: "Sarasota County",
    trade: "hvac",
    region: "gulf",
    opportunityType: "Vendor onboarding",
    timing: "Illustrative vendor review",
    summary: "A sample account showing the path from buyer research to vendor packet, operations contact, and dispatch route.",
    coordinates: [-82.5307, 27.3364],
  },
  {
    id: "gulf-plumbing-maintenance",
    title: "Hospitality plumbing service coverage",
    buyerType: "Hospitality operator",
    city: "Fort Myers",
    county: "Lee County",
    trade: "plumbing",
    region: "gulf",
    opportunityType: "Preventive maintenance",
    timing: "Illustrative service review",
    summary: "A recurring-service example focused on response coverage, preventive work, and a known facilities contact.",
    coordinates: [-81.8723, 26.6406],
  },
  {
    id: "south-plumbing-portfolio",
    title: "Mixed-use plumbing maintenance portfolio",
    buyerType: "Asset management company",
    city: "Miami",
    county: "Miami-Dade County",
    trade: "plumbing",
    region: "south",
    opportunityType: "Preventive maintenance",
    timing: "Illustrative renewal cycle",
    summary: "A sample multi-site relationship where service consistency and a completed vendor file can support repeat work.",
    coordinates: [-80.1918, 25.7617],
  },
  {
    id: "south-electrical-vendor",
    title: "Retail electrical service vendor opening",
    buyerType: "Retail facilities team",
    city: "Fort Lauderdale",
    county: "Broward County",
    trade: "electrical",
    region: "south",
    opportunityType: "Vendor onboarding",
    timing: "Illustrative qualification window",
    summary: "A sample vendor-opening signal for a contractor able to support recurring service calls across a defined territory.",
    coordinates: [-80.1373, 26.1224],
  },
  {
    id: "south-roofing-contract",
    title: "Commercial roofing contract review",
    buyerType: "Real estate operating company",
    city: "West Palm Beach",
    county: "Palm Beach County",
    trade: "roofing",
    region: "south",
    opportunityType: "Contract timing",
    timing: "Illustrative renewal signal",
    summary: "A timing-based example that helps focus outreach before an incumbent service relationship may renew.",
    coordinates: [-80.0534, 26.7153],
  },
  {
    id: "north-hvac-facilities",
    title: "Institutional HVAC service solicitation",
    buyerType: "Public facilities department",
    city: "Jacksonville",
    county: "Duval County",
    trade: "hvac",
    region: "north",
    opportunityType: "Solicitation",
    timing: "Illustrative response period",
    summary: "A sample documented opportunity with a defined trade, service area, buyer category, and response period.",
    coordinates: [-81.6557, 30.3322],
  },
  {
    id: "north-roofing-portfolio",
    title: "Managed-property roofing vendor network",
    buyerType: "Property management group",
    city: "Gainesville",
    county: "Alachua County",
    trade: "roofing",
    region: "north",
    opportunityType: "Vendor onboarding",
    timing: "Illustrative network expansion",
    summary: "A sample relationship opportunity centered on qualification for future repair and replacement requests.",
    coordinates: [-82.3248, 29.6516],
  },
  {
    id: "north-plumbing-service",
    title: "Commercial plumbing response coverage",
    buyerType: "Regional facilities manager",
    city: "Tallahassee",
    county: "Leon County",
    trade: "plumbing",
    region: "north",
    opportunityType: "Preventive maintenance",
    timing: "Illustrative coverage review",
    summary: "A sample account signal for a contractor offering planned maintenance and responsive commercial service.",
    coordinates: [-84.2807, 30.4383],
  },
  {
    id: "central-roofing-timing",
    title: "Industrial roofing service review",
    buyerType: "Industrial property operator",
    city: "Daytona Beach",
    county: "Volusia County",
    trade: "roofing",
    region: "central",
    opportunityType: "Contract timing",
    timing: "Illustrative budget cycle",
    summary: "A sample timing signal showing how location, asset type, and budget cycle can shape account prioritization.",
    coordinates: [-81.0228, 29.2108],
  },
];

export function getB2BDemoResults(trade: B2BDemoTrade, region: B2BDemoRegion) {
  const matching = B2B_DEMO_OPPORTUNITIES.filter((opportunity) =>
    (trade === "all" || opportunity.trade === trade)
    && (region === "all" || opportunity.region === region));

  return {
    results: matching.slice(0, B2B_DEMO_RESULT_LIMIT),
    total: matching.length,
    limited: matching.length > B2B_DEMO_RESULT_LIMIT,
  };
}
