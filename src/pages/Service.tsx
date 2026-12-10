import { useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { flushSync } from "react-dom";
import { CircleDollarSign, Clock, Undo2, Zap } from "lucide-react";
import { category, offers, provider, providers, visitServices, type CategorySlug } from "../content";
import { at, availableToday, freeAt, nextAvailable, orderTimes, sameDayOpen } from "../data";
import { useApp, useTitle } from "../hooks/context";
import { useScrollProgress } from "../hooks/scroll";
import { CategoryArt } from "../components/art";
import { coveredServices, ProCard } from "../components/pros";
import { useServicesLabel } from "../components/BookingUI";
import { JobChecklist } from "../components/visit";
import { Breadcrumbs, Empty, NotFound, PageBand, Segmented } from "../components/ui";

/** Prices are the same with every professional, so the choice is about trust and time: best match, rating, or soonest. */
type Sort = "recommended" | "soonest" | "rating";

/** Animate list changes with the View Transitions API where supported; plain update otherwise. */
export function useListTransition() {
  const { reducedMotion } = useApp();
  return (update: () => void) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!reducedMotion && typeof doc.startViewTransition === "function") {
      doc.startViewTransition(() => flushSync(update));
    } else update();
  };
}

/** Where the person is in the services they ticked: "Service 1 of 2 · Next: Electrical". */
export function QueueBanner({ slug }: { slug: CategorySlug }) {
  const { t, tr, queue, cart } = useApp();
  if (queue.length < 2 || !queue.includes(slug)) return null;
  const covered = coveredServices(cart);
  const inCart = (s: CategorySlug) => covered.has(s);
  const index = queue.indexOf(slug);
  const next = queue.find((s) => s !== slug && !inCart(s));
  return (
    <section className="queue" aria-label={t("queueLabel")}>
      <ol className="queue-dots" aria-hidden="true">
        {queue.map((s) => (
          <li key={s} className={`svc-${s}${s === slug ? " current" : inCart(s) ? " done" : ""}`} />
        ))}
      </ol>
      <p>
        <b>{t("queueStep", { n: index + 1, total: queue.length })}</b>
        <span>{next ? t("queueNext", { name: tr(category(next)!.name) }) : t("queueLast")}</span>
      </p>
    </section>
  );
}

export function Service() {
  const { slug } = useParams();
  const c = category(slug);
  const { t, tr, pl, duration, reducedMotion, cart, queue, stats } = useApp();
  const servicesLabel = useServicesLabel();
  const [params, setParams] = useSearchParams();
  const animate = useListTransition();
  const band = useRef<HTMLElement>(null);
  useScrollProgress(band, reducedMotion, undefined, [slug]);
  useTitle(c ? tr(c.name) : undefined);
  if (!c) return <NotFound />;

  const jobs = (params.get("jobs") || "").split(",").filter((id) => c.jobs.some((j) => j.id === id));
  // After hours, same-day mode explains itself instead of showing an empty list.
  const closed = !sameDayOpen();
  const urgent = params.get("urgent") === "1" && !closed;
  const today = urgent || (params.get("today") === "1" && !closed);
  const top = params.get("top") === "1";
  const asked = params.get("sort");
  const sort: Sort = asked === "soonest" || asked === "rating" ? asked : "recommended";
  const set = (patch: Record<string, string | null>, animated = true) => {
    const run = () =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(patch)) v === null || v === "" ? next.delete(k) : next.set(k, v);
          return next;
        },
        { replace: true, preventScrollReset: true },
      );
    animated ? animate(run) : run();
  };

  // Someone already coming for another service in this order, or able to cover another ticked
  // service, goes first with one line saying why: one visit instead of two.
  const coming = new Map(cart.map((v) => [v.provider, visitServices(v.jobs, provider(v.provider)?.category)] as const));
  const covered = coveredServices(cart);
  const shown = providers.filter((p) => offers(p, c.slug) && (!today || availableToday(p)) && (!top || stats(p).rating >= 4.8));
  // The order already has a time (another service): people free then are said so and, in Recommended, come
  // first. Only when it tells them apart: if everyone is free, the line would say nothing.
  const anchor = today ? undefined : orderTimes(cart, {}, (v) => visitServices(v.jobs, provider(v.provider)?.category)).find((g) => !g.services.includes(c.slug));
  const free = new Set(anchor ? shown.filter((p) => freeAt(p, anchor.date, anchor.time)).map((p) => p.id) : []);
  const tellsApart = free.size > 0 && free.size < shown.length;
  const noteFor = (id: number) => {
    const p = providers.find((x) => x.id === id)!;
    const already = coming.get(id)?.find((s) => s !== c.slug);
    if (already) return { rank: 2, text: t("alreadyComing", { service: tr(category(already)!.name) }) };
    const other = p.also.concat(p.category).find((s) => s !== c.slug && queue.includes(s) && !covered.has(s));
    if (other) return { rank: 1, text: t("canDoBoth", { service: tr(category(other)!.name) }) };
    if (tellsApart && anchor && free.has(id)) return { rank: sort === "recommended" ? 0.5 : 0, text: t("freeAtYourTime", { services: servicesLabel(anchor.services) }), quiet: true };
    return { rank: 0, text: undefined };
  };
  const soonest = (id: number) => {
    const n = nextAvailable(providers.find((x) => x.id === id)!);
    return n ? at(n.date, n.time) : Infinity;
  };
  const list = [...shown]
    .sort(
      (a, b) =>
        noteFor(b.id).rank - noteFor(a.id).rank ||
        (sort === "soonest"
          ? soonest(a.id) - soonest(b.id) || stats(b).rating - stats(a).rating
          : sort === "rating"
            ? stats(b).rating - stats(a).rating || stats(b).reviewCount - stats(a).reviewCount
            : // Recommended: this service's own specialists before people for whom it's a second trade
              Number(b.category === c.slug) - Number(a.category === c.slug) ||
              stats(b).rating * Math.log(stats(b).reviewCount) - stats(a).rating * Math.log(stats(a).reviewCount) ||
              soonest(a.id) - soonest(b.id)),
    );
  // The typical visit is the most common job: the first one that isn't an inspection.
  const typical = c.jobs.find((j) => !j.visit)!;

  return (
    <>
      <PageBand
        ref={band}
        svc={c.slug}
        className="band-parallax"
        before={<Breadcrumbs items={[{ to: "/services", label: t("navServices") }, { label: tr(c.name) }]} />}
        title={tr(c.name)}
        lead={tr(c.intro)}
        art={
          <div className="band-art-frame">
            <CategoryArt slug={c.slug} />
          </div>
        }
      >
        <ul className="facts">
          <li>
            <Clock size={18} aria-hidden="true" />
            <span>
              <b>{t("factDuration")}</b>
              {duration(typical.mins)}
            </span>
          </li>
          <li>
            <CircleDollarSign size={18} aria-hidden="true" />
            <span>
              <b>{t("factPrice")}</b>
              {t("factPriceBody")}
            </span>
          </li>
          <li>
            <Undo2 size={18} aria-hidden="true" />
            <span>
              <b>{t("factCancel")}</b>
              {t("factCancelBody")}
            </span>
          </li>
        </ul>
      </PageBand>

      <div className="container page">
        <QueueBanner slug={c.slug} />

        <section className="block" aria-labelledby="jobs-title">
          <h2 id="jobs-title" className="block-title">
            {t("whatNeeded")}
          </h2>
          <JobChecklist slug={c.slug} value={jobs} onChange={(next) => set({ jobs: next.join(",") }, false)} legend={t("whatNeeded")} hint={t("whatNeededBody")} legendHidden urgent={urgent} />
        </section>

        <section className="block" aria-labelledby="pros-title">
          <div className="list-head">
            <div>
              <h2 id="pros-title" className="block-title">
                {t("choosePro")}
              </h2>
              <p className="muted" role="status">
                {pl("pros", list.length)}
              </p>
            </div>
            <div className="list-controls">
              <div className="chips" role="group" aria-label={t("choosePro")}>
                <button type="button" className="chip" aria-pressed={today} onClick={() => set({ today: today ? null : "1", urgent: null })}>
                  <Zap size={14} aria-hidden="true" />
                  {t("filterToday")}
                </button>
                <button type="button" className="chip" aria-pressed={top} onClick={() => set({ top: top ? null : "1" })}>
                  {t("filterTop")}
                </button>
              </div>
              <Segmented<Sort>
                name="sort"
                legend={t("sortBy")}
                value={sort}
                onChange={(v) => set({ sort: v === "recommended" ? null : v })}
                options={[
                  { value: "recommended", label: t("sortRecommended") },
                  { value: "soonest", label: t("sortSoonest") },
                  { value: "rating", label: t("sortRating") },
                ]}
              />
            </div>
          </div>
          {closed && params.get("urgent") === "1" && (
            <p className="notice urgent-notice">
              <Zap size={16} aria-hidden="true" />
              <span>
                <b>{t("sameDayClosedTitle")}.</b> {t("sameDayClosedBody")}
              </span>
            </p>
          )}
          {urgent && (
            <p className="notice urgent-notice">
              <Zap size={16} aria-hidden="true" />
              {t("urgentBanner")}
              <button type="button" className="text-button" onClick={() => set({ urgent: null, today: null })}>
                {t("showAll")}
              </button>
            </p>
          )}
          {list.length ? (
            <div className="pro-list">
              {list.map((p) => (
                <ProCard key={p.id} p={p} jobs={jobs} urgent={urgent} slug={c.slug} note={noteFor(p.id).text} quiet={noteFor(p.id).quiet} />
              ))}
            </div>
          ) : (
            <Empty art="search" title={t("noProsTitle")} body={t("noProsBody")}>
              <button type="button" className="button ghost" onClick={() => set({ today: null, top: null, urgent: null })}>
                {t("clearFilters")}
              </button>
            </Empty>
          )}
        </section>
      </div>
    </>
  );
}
