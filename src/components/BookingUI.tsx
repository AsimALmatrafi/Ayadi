import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Check, CheckCircle2, Circle, Clock, Copy, Star, Truck, XCircle, Zap } from "lucide-react";
import { category, hasInspection, jobInfo, provider, visitMinutes, visitPrice, visitServices, type CategorySlug } from "../content";
import { formatDate, formatTime, liveStatus, plusHours, type Contact, type DraftVisit, type Visit, type VisitStatus } from "../data";
import { useApp } from "../hooks/context";
import { Avatar, Forward } from "./ui";
import { CategoryArt } from "./art";

const statusIcon = { Confirmed: CheckCircle2, OnTheWay: Truck, Completed: CheckCircle2, Cancelled: XCircle };
export function StatusBadge({ status }: { status: VisitStatus }) {
  const { t } = useApp();
  const Icon = statusIcon[status];
  return (
    <span className={`badge status-${status}`}>
      <Icon size={15} aria-hidden="true" />
      {t(status)}
    </span>
  );
}
export function UrgentBadge() {
  const { t } = useApp();
  return (
    <span className="badge urgent">
      <Zap size={15} aria-hidden="true" />
      {t("sameDay")}
    </span>
  );
}

export function CopyReference({ reference, label }: { reference: string; label?: string }) {
  const { t } = useApp();
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) throw Error("unsupported");
      await navigator.clipboard.writeText(reference);
      setState("done");
      setTimeout(() => setState("idle"), 2400);
    } catch {
      setState("failed");
    }
  }
  return (
    <div className="reference">
      <span className="muted">{label ?? t("reference")}</span>
      <code dir="ltr">{reference}</code>
      <button type="button" className="text-button" onClick={copy}>
        {state === "done" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {state === "done" ? t("copied") : t("copy")}
      </button>
      <span className="visually-hidden" aria-live="polite">
        {state === "done" ? t("copied") : state === "failed" ? t("copyFailed") : ""}
      </span>
      {state === "failed" && <p className="hint">{t("copyFailed")}</p>}
    </div>
  );
}

export function Timeline({ status }: { status: VisitStatus }) {
  const { t } = useApp();
  if (status === "Cancelled")
    return (
      <p className="timeline-cancelled">
        <XCircle size={20} aria-hidden="true" />
        {t("Cancelled")}
      </p>
    );
  const stages = ["Requested", "Confirmed", "OnTheWay", "Completed"] as const;
  // Completed means every stage is done, including the last one.
  const current = status === "Completed" ? stages.length : stages.indexOf(status);
  return (
    <ol className="timeline" aria-label={t("progressTitle")}>
      {stages.map((s, i) => (
        <li key={s} className={i < current ? "done" : i === current ? "current" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="node">
            {i < current ? <Check size={14} aria-hidden="true" /> : i === current ? <Clock size={14} aria-hidden="true" /> : <Circle size={10} aria-hidden="true" />}
          </span>
          <span>{t(s)}</span>
        </li>
      ))}
    </ol>
  );
}

/**
 * "Fix a leak + Unblock a drain". When a visit spans two services, an inspection says which service it's
 * for ("Inspection visit (Electrical)"), because every service has one with the same name.
 */
export function useJobsTitle() {
  const { tr } = useApp();
  return (jobs: readonly string[], fallback: CategorySlug) => {
    const multi = visitServices(jobs).length > 1;
    const names = jobs
      .map((id) => jobInfo(id))
      .filter(Boolean)
      .map((info) => (multi && info!.job.visit ? `${tr(info!.job.name)} (${tr(category(info!.slug)!.name)})` : tr(info!.job.name)));
    return names.length ? names.join(" + ") : tr(category(fallback)!.name);
  };
}
/** "Air conditioning + Electrical" */
export function useServicesLabel() {
  const { tr } = useApp();
  return (slugs: readonly CategorySlug[]) => slugs.map((s) => tr(category(s)!.name)).join(" + ");
}

/**
 * A visit that spans two services carries both colours: the accent stripe splits in two and tinted
 * surfaces blend from one service's tint to the other's. One service: no extra style.
 */
export function duoStyle(services: readonly CategorySlug[]): CSSProperties | undefined {
  if (services.length < 2) return undefined;
  const [a, b] = services;
  return {
    ["--accent-a" as string]: `var(--${a}-dot)`,
    ["--accent-b" as string]: `var(--${b}-dot)`,
    ["--tint-a" as string]: `var(--${a}-tint)`,
    ["--tint-b" as string]: `var(--${b}-tint)`,
  };
}
/** One drawing per service: a single service fills the space; two overlap like a pair of cards. */
export function VisitArt({ services }: { services: readonly CategorySlug[] }) {
  if (services.length < 2) return <CategoryArt slug={services[0]} />;
  return (
    <span className="duo-art">
      {services.slice(0, 2).map((s) => (
        <span key={s} className={`duo-tile svc-${s}`}>
          <CategoryArt slug={s} />
        </span>
      ))}
    </span>
  );
}
/** Each service name in its own colour, joined with "+". */
export function ServicesLabel({ services }: { services: readonly CategorySlug[] }) {
  const { tr } = useApp();
  return (
    <>
      {services.map((s, i) => (
        <span key={s} className={`svc-name svc-${s}`}>
          {i > 0 && " + "}
          {tr(category(s)!.name)}
        </span>
      ))}
    </>
  );
}
export function useWhen() {
  const { lang } = useApp();
  return (v: Pick<DraftVisit, "date" | "time" | "urgent">) =>
    `${formatDate(v.date, lang)} · ${formatTime(v.time, lang)}${v.urgent ? ` – ${formatTime(plusHours(v.time, 2), lang)}` : ""}`;
}

export function addressLine(c: Pick<Contact, "location">, t: ReturnType<typeof useApp>["t"], lang: "en" | "ar") {
  const l = c.location;
  return [[l.building, l.street].filter(Boolean).join(" "), l.district, t(l.city)].filter(Boolean).join(lang === "ar" ? "، " : ", ");
}

/** A visit as a compact block: service colour, drawing, who, what, when and the price. */
export function VisitBlock({ v, actions, children }: { v: DraftVisit; actions?: ReactNode; children?: ReactNode }) {
  const { tr, money, duration, t } = useApp();
  const p = provider(v.provider)!;
  const services = visitServices(v.jobs, p.category);
  const jobsTitle = useJobsTitle();
  const when = useWhen();
  const cost = visitPrice(v.jobs, v.urgent);
  return (
    <article className={`visit-block svc-${services[0]}${services.length > 1 ? " duo" : ""}`} style={duoStyle(services)}>
      <div className="visit-thumb" aria-hidden="true">
        <VisitArt services={services} />
      </div>
      <div className="visit-main">
        <p className="visit-service">
          <ServicesLabel services={services} />
        </p>
        <h3>{jobsTitle(v.jobs, services[0])}</h3>
        <p className="visit-who">
          <Avatar p={p} size={24} />
          {tr(p.name)}
        </p>
        <p className="visit-when">
          <CalendarDays size={16} aria-hidden="true" />
          {v.time ? when(v) : t("noTimeYet")}
          {v.urgent && <UrgentBadge />}
        </p>
        {children}
      </div>
      <div className="visit-side">
        <p className="visit-price">
          <strong>{money(cost)}</strong>
          <span className="muted">
            {hasInspection(v.jobs) && `${t("repairOnSite")} · `}
            {v.urgent && `${t("urgentFee")} · `}
            {duration(visitMinutes(v.jobs))}
          </span>
        </p>
        {v.photo && <img className="visit-photo" src={v.photo} alt={t("photoAlt")} />}
        {actions && <div className="visit-actions">{actions}</div>}
      </div>
    </article>
  );
}

/** A booked visit in My bookings. The whole card opens the visit. */
export function VisitCard({ v }: { v: Visit }) {
  const { t, tr } = useApp();
  const p = provider(v.provider)!;
  const status = liveStatus(v);
  const jobsTitle = useJobsTitle();
  const when = useWhen();
  const services = visitServices(v.jobs, v.category);
  const main = services[0];
  return (
    <article
      className={`booking-card svc-${main}${services.length > 1 ? " duo" : ""}${status === "Cancelled" ? " is-cancelled" : ""}`}
      style={duoStyle(services)}
    >
      <div className="booking-thumb" aria-hidden="true">
        <VisitArt services={services} />
      </div>
      <div className="booking-main">
        <div className="booking-badges">
          <StatusBadge status={status} />
          {v.urgent && <UrgentBadge />}
          {!!v.rescheduled && status === "Confirmed" && <span className="badge neutral">{t("rescheduledNote")}</span>}
        </div>
        <h3 className="card-title">
          <Link className="stretched" to={`/bookings/${v.id}`}>
            {jobsTitle(v.jobs, main)}
          </Link>
        </h3>
        <p className="booking-who">
          <Avatar p={p} size={24} />
          {tr(p.name)}
        </p>
        <p className="booking-when">
          <CalendarDays size={16} aria-hidden="true" />
          {when(v)}
        </p>
        {status === "Completed" && !v.rating && (
          <p className="rate-prompt">
            <Star size={16} fill="currentColor" aria-hidden="true" />
            {t("rateNow", { name: tr(p.name) })}
          </p>
        )}
        {v.rating && (
          <p className="rated">
            <span aria-hidden="true">{"★".repeat(v.rating.stars)}</span>
            <span className="visually-hidden">{t("starsLabel", { n: v.rating.stars })}</span>
          </p>
        )}
      </div>
      <code className="booking-ref" dir="ltr">
        {v.id}
      </code>
      <Forward size={18} />
    </article>
  );
}
