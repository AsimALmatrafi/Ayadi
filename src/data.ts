import type { CategorySlug, Provider } from "./content";
import type { CityId } from "./utils/location";

export type Lang = "en" | "ar";
export type Theme = "light" | "dark";
export type HomeLocation = {
  city: CityId;
  district: string;
  street: string;
  building: string;
  shortCode: string;
  pin?: { lat: number; lng: number };
};
/** One professional, one appointment, one or more jobs. Lives in the order basket until checkout. */
export type DraftVisit = {
  key: string;
  provider: number;
  jobs: string[];
  urgent: boolean;
  date: string;
  time: string;
  notes: string;
  /** a downscaled JPEG data URL of the problem, kept on this device only */
  photo?: string;
};
export type Contact = { name: string; phone: string; location: HomeLocation };
export type Rating = { stars: number; comment: string; date: string };
export type Visit = DraftVisit & {
  id: string;
  orderId: string;
  category: CategorySlug;
  cancelled?: boolean;
  rescheduled?: number;
  rating?: Rating;
};
export type Order = Contact & { id: string; createdAt: string; visits: Visit[]; sample?: boolean };
export type VisitStatus = "Confirmed" | "OnTheWay" | "Completed" | "Cancelled";

export const keys = {
  lang: "ayadi-lang",
  theme: "ayadi-theme",
  orders: "ayadi-orders",
  cart: "ayadi-cart",
  contact: "ayadi-contact",
  seeded: "ayadi-seeded",
  queue: "ayadi-queue",
  picks: "ayadi-picks",
  hero: "ayadi-hero-played",
  intro: "ayadi-logo-played",
};

export function read<T>(key: string, fallback: T, store: "local" | "session" = "local"): T {
  try {
    const s = store === "local" ? localStorage : sessionStorage;
    return JSON.parse(s.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown, store: "local" | "session" = "local") {
  try {
    (store === "local" ? localStorage : sessionStorage).setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/* ---------- dates ---------- */
const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export function addDays(date: string, n: number) {
  const d = new Date(`${date}T12:00`);
  d.setDate(d.getDate() + n);
  return iso(d);
}
export const at = (date: string, time: string) => new Date(`${date}T${time}`).getTime();

/* ---------- availability ---------- */
export const STANDARD_TIMES = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];
export const URGENT_TIMES = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];
export const LEAD_MINUTES = 60;

/** Deterministic "already booked" slots so each schedule looks lived-in. */
export function isBooked(providerId: number, date: string, time: string) {
  let h = providerId * 31;
  for (const ch of date + time) h = (h * 33 + ch.charCodeAt(0)) % 1000003;
  return h % 4 === 0;
}
export type Slot = { time: string; available: boolean };
export function slotsFor(p: Pick<Provider, "id" | "today">, date: string, urgent: boolean, now = Date.now()): Slot[] {
  if (!date) return [];
  const isToday = date === iso(new Date(now));
  if (urgent && !isToday) return [];
  const times = urgent ? URGENT_TIMES : STANDARD_TIMES;
  return times
    .filter((time) => at(date, time) > now + LEAD_MINUTES * 60000)
    .map((time) => ({
      time,
      available: urgent ? p.today : !(isToday && !p.today) && !isBooked(p.id, date, time),
    }));
}
export function nextAvailable(p: Pick<Provider, "id" | "today">, now = Date.now()) {
  const start = iso(new Date(now));
  for (let i = 0; i < 14; i++) {
    const date = addDays(start, i);
    const slot = slotsFor(p, date, false, now).find((s) => s.available);
    if (slot) return { date, time: slot.time };
  }
  return null;
}
/** Same-day windows still open for anyone today (they end at 8–10 PM). */
export const sameDayOpen = (now = Date.now()) => URGENT_TIMES.some((t) => at(iso(new Date(now)), t) > now + LEAD_MINUTES * 60000);
/** "Available today" is only true while this professional still has a same-day window left. */
export const availableToday = (p: Pick<Provider, "id" | "today">, now = Date.now()) =>
  p.today && slotsFor(p, iso(new Date(now)), true, now).some((s) => s.available);
/** Standard times on a day when every professional in the list is free. */
export function commonTimes(ps: Pick<Provider, "id" | "today">[], date: string, now = Date.now()) {
  if (!ps.length) return [];
  const lists = ps.map((p) => slotsFor(p, date, false, now));
  return lists[0]
    .filter((s) => lists.every((l) => l.some((x) => x.time === s.time && x.available)))
    .map((s) => s.time);
}

/**
 * The times other visits in the order are already booked for, grouped (two visits at the same time are one
 * entry), soonest first. Same-day windows and times already gone are left out. A visit planner offers these as
 * "same time as your … visit", so nobody has to remember the first time to repeat it (recognition over recall).
 * `services` resolves which services each visit covers.
 */
export function orderTimes<V extends Pick<DraftVisit, "key" | "provider" | "jobs" | "urgent" | "date" | "time">>(
  visits: V[],
  except: { key?: string; provider?: number },
  services: (v: V) => CategorySlug[],
  now = Date.now(),
) {
  const groups: { date: string; time: string; services: CategorySlug[] }[] = [];
  for (const v of visits) {
    if (v.key === except.key || v.provider === except.provider || v.urgent || !v.time || at(v.date, v.time) <= now) continue;
    const g = groups.find((x) => x.date === v.date && x.time === v.time);
    const s = services(v);
    if (g) g.services.push(...s.filter((x) => !g.services.includes(x)));
    else groups.push({ date: v.date, time: v.time, services: [...s] });
  }
  return groups.sort((a, b) => at(a.date, a.time) - at(b.date, b.time));
}
/** Whether a professional can come at exactly this time (a normal, not same-day, visit). */
export const freeAt = (p: Pick<Provider, "id" | "today">, date: string, time: string, now = Date.now()) =>
  slotsFor(p, date, false, now).some((s) => s.time === time && s.available);

/* ---------- statuses ---------- */
export function liveStatus(v: Pick<Visit, "date" | "time" | "cancelled">, now = Date.now()): VisitStatus {
  if (v.cancelled) return "Cancelled";
  const start = at(v.date, v.time);
  if (now >= start + 2 * 3600000) return "Completed";
  if (now >= start - 3600000) return "OnTheWay";
  return "Confirmed";
}
export const canChange = (v: Visit, now = Date.now()) => liveStatus(v, now) === "Confirmed";
export const isLateCancel = (v: Visit, now = Date.now()) => at(v.date, v.time) - now < 2 * 3600000;
export const allVisits = (orders: Order[]) => orders.flatMap((o) => o.visits);

/* ---------- formatting ---------- */
const locale = (lang: Lang) => (lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB");
export function formatDate(date: string, lang: Lang, style: "long" | "short" = "long") {
  return new Intl.DateTimeFormat(locale(lang), {
    weekday: style === "long" ? "long" : "short",
    day: "numeric",
    month: style === "long" ? "long" : "short",
  }).format(new Date(`${date}T12:00`));
}
export function formatMonthYear(date: string, lang: Lang) {
  return new Intl.DateTimeFormat(locale(lang), { month: "long", year: "numeric" }).format(new Date(`${date}T12:00`));
}
export function formatDay(date: string, lang: Lang) {
  return new Intl.DateTimeFormat(locale(lang), { day: "numeric", month: "short" }).format(new Date(`${date}T12:00`));
}
export function weekday(date: string, lang: Lang) {
  return new Intl.DateTimeFormat(locale(lang), { weekday: "short" }).format(new Date(`${date}T12:00`));
}
export const dayNumber = (date: string) => String(Number(date.slice(8, 10)));
export function formatTime(time: string, lang: Lang) {
  const [h, m] = time.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return time;
  const period = lang === "ar" ? (h < 12 ? "ص" : "م") : h < 12 ? "AM" : "PM";
  return `${h % 12 || 12}:${pad(m)} ${period}`;
}
export const plusHours = (time: string, n: number) => `${pad(Number(time.slice(0, 2)) + n)}:${time.slice(3)}`;

/** Hours in words: 0.5 → "30 min", 1.5 → "1.5 hrs"; Arabic uses نصف ساعة، ساعة ونصف، ساعتين… */
function hoursText(h: number, lang: Lang) {
  if (lang === "en") return h < 1 ? `${Math.round(h * 60)} min` : `${h} hr${h === 1 ? "" : "s"}`;
  const whole = Math.floor(h);
  const half = h - whole >= 0.5;
  if (whole === 0) return "نصف ساعة";
  const base = whole === 1 ? "ساعة" : whole === 2 ? "ساعتين" : `${whole} ${whole <= 10 ? "ساعات" : "ساعة"}`;
  return half ? `${base} ونصف` : base;
}
/** "about 45 min", "30 min – 1.5 hrs", "1–2 hrs", "1–2 days" and their Arabic forms, from a range in minutes. */
export function formatDuration([a, b]: readonly [number, number], lang: Lang) {
  if (b >= 480) {
    const [x, y] = [Math.max(1, Math.round(a / 480)), Math.max(1, Math.round(b / 480))];
    if (lang === "ar") return x === y ? (x === 1 ? "يوم واحد" : x === 2 ? "يومان" : `${x} أيام`) : `من ${x === 1 ? "يوم" : x === 2 ? "يومين" : `${x} أيام`} إلى ${y === 2 ? "يومين" : `${y} أيام`}`;
    return x === y ? `${x} day${x > 1 ? "s" : ""}` : `${x}–${y} days`;
  }
  if (b < 60) return lang === "ar" ? `حوالي ${b} دقيقة` : `about ${b} min`;
  const half = (m: number) => Math.max(0.5, Math.round(m / 30) / 2);
  const [x, y] = [half(a), half(b)];
  if (x === y) return lang === "ar" ? `حوالي ${hoursText(x, lang)}` : `about ${hoursText(x, lang)}`;
  if (lang === "ar") return `من ${hoursText(x, lang)} إلى ${hoursText(y, lang)}`;
  // "1.5–2 hrs" from an hour up; "30 min – 1.5 hrs" when it starts below an hour
  return x >= 1 ? `${x}–${y} hrs` : `${hoursText(x, lang)} – ${hoursText(y, lang)}`;
}
