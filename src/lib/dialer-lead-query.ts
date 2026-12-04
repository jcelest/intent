export function dialerLeadListUrl(statusFilter: string, limit = 1000) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (statusFilter === "archived") params.set("status", "archived");
  return `/api/dialer/leads?${params.toString()}`;
}
