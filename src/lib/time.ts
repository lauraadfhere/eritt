// Request-time clock helpers for server components — keeps the "now"
// value out of render scope and consistent across a page's queries.
export const nowMs = () => Date.now();
export const nowIso = () => new Date().toISOString();
export const daysAgoMs = (days: number) => Date.now() - days * 86_400_000;
export const daysAgoIso = (days: number) => new Date(daysAgoMs(days)).toISOString();
