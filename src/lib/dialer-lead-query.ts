export const DIALER_LEAD_PAGE_SIZE = 250;

export function dialerLeadListUrl(statusFilter: string, limit = DIALER_LEAD_PAGE_SIZE, offset = 0) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (offset > 0) params.set("offset", String(offset));
  if (statusFilter === "archived") params.set("status", "archived");
  return `/api/dialer/leads?${params.toString()}`;
}
