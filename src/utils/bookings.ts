import { liveStatus, at, type Visit, type Order } from "../data.ts";

export const referenceAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Short, unambiguous order references such as AY-7Q4MXA. Visits add -1, -2… */
export function createReference(
  existing: readonly Pick<Order, "id">[],
  random: (bytes: Uint8Array) => Uint8Array = (bytes) => crypto.getRandomValues(bytes),
) {
  const used = new Set(existing.map((b) => b.id));
  const limit = Math.floor(256 / referenceAlphabet.length) * referenceAlphabet.length;
  for (let attempt = 0; attempt < 10000; attempt++) {
    let suffix = "";
    while (suffix.length < 6) {
      for (const byte of random(new Uint8Array(12))) {
        if (byte < limit) suffix += referenceAlphabet[byte % referenceAlphabet.length];
        if (suffix.length === 6) break;
      }
    }
    const id = `AY-${suffix}`;
    if (!used.has(id)) return id;
  }
  throw new Error("Could not allocate a unique order reference");
}

export type VisitFilter = "all" | "upcoming" | "completed" | "cancelled";
export const visitFilters: VisitFilter[] = ["all", "upcoming", "completed", "cancelled"];
export function matchesFilter(v: Pick<Visit, "date" | "time" | "cancelled">, filter: VisitFilter, now = Date.now()) {
  const s = liveStatus(v, now);
  if (filter === "all") return true;
  if (filter === "completed") return s === "Completed";
  if (filter === "cancelled") return s === "Cancelled";
  return s === "Confirmed" || s === "OnTheWay";
}
/** Upcoming visits first (soonest first), then the rest (most recent first). */
export function orderVisits<T extends Pick<Visit, "date" | "time" | "cancelled">>(visits: T[], now = Date.now()) {
  return [...visits].sort((a, b) => {
    const au = matchesFilter(a, "upcoming", now),
      bu = matchesFilter(b, "upcoming", now);
    const ta = at(a.date, a.time),
      tb = at(b.date, b.time);
    return au !== bu ? (au ? -1 : 1) : au ? ta - tb : tb - ta;
  });
}
