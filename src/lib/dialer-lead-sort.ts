export type LastCallSortDirection = "asc" | "desc";

function lastCallTimestamp(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number" && !(value instanceof Date)) return null;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function sortLeadsByLastCall<T extends { last_call_at?: unknown }>(
  leads: T[],
  direction: LastCallSortDirection,
) {
  return leads
    .map((lead, index) => ({ lead, index, timestamp: lastCallTimestamp(lead.last_call_at) }))
    .sort((left, right) => {
      if (left.timestamp === null && right.timestamp === null) return left.index - right.index;
      if (left.timestamp === null) return 1;
      if (right.timestamp === null) return -1;
      const difference = direction === "asc"
        ? left.timestamp - right.timestamp
        : right.timestamp - left.timestamp;
      return difference || left.index - right.index;
    })
    .map(({ lead }) => lead);
}
