import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CircleAlert, Plus, Sparkles } from "lucide-react";
import { categories, category, hasInspection, offers, provider, servicesOf, visitMinutes, visitPrice, visitServices, type CategorySlug } from "../content";
import { availableToday, freeAt, nextAvailable, orderTimes, slotsFor, today, type DraftVisit } from "../data";
import { useApp, useTitle } from "../hooks/context";
import { CategoryArt, SuccessTick } from "../components/art";
import { JobChecklist, PhotoField, WhenPicker } from "../components/visit";
import { duoStyle, useJobsTitle, useServicesLabel, useWhen } from "../components/BookingUI";
import { coveredServices } from "../components/pros";
import { Avatar, Breadcrumbs, Forward, Modal, NotFound, PageBand, Rating, TextField } from "../components/ui";
import { QueueBanner } from "./Service";

const newKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/**
 * Plan one visit: which jobs, when, and anything the professional should know.
 * - Jobs already chosen on the service page show as a summary with "Change", so nobody picks them twice.
 * - A professional verified for two services can do jobs from both in this one visit.
 * - If this professional is already in the order, the jobs join that visit: no second appointment.
 * "Add to order" keeps the person in control: nothing is booked until checkout.
 */
export function VisitSetup() {
  const { id } = useParams();
  const p = provider(id);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, tr, pl, money, duration, cart, queue, putInCart, notify } = useApp();
  const when = useWhen();
  const jobsTitle = useJobsTitle();
  const servicesLabel = useServicesLabel();
  const askedService = params.get("service") as CategorySlug | null;
  const service: CategorySlug | undefined = p ? (askedService && offers(p, askedService) ? askedService : p.category) : undefined;
  const editKey = params.get("edit");
  const editing = p ? cart.find((v) => v.key === editKey && v.provider === p.id) : undefined;
  // Already coming for something else? Then this page adds to that visit instead of making a second one.
  const joining = p && !editing ? cart.find((v) => v.provider === p.id) : undefined;
  const [draft, setDraft] = useState<DraftVisit>(() => {
    const wanted = (params.get("jobs") || "").split(",").filter((j) => !!p && servicesOf(p).some((s) => category(s)!.jobs.some((x) => x.id === j)));
    if (editing) return editing;
    if (joining) return { ...joining, jobs: [...joining.jobs, ...wanted.filter((j) => !joining.jobs.includes(j))] };
    const urgent = params.get("urgent") === "1" && !!p && availableToday(p);
    const next = p ? nextAvailable(p) : null;
    // Another visit in the order already has a day: open on that day if this professional can come then,
    // so a household that's home on Saturday doesn't have to find Saturday again.
    const sameDay = p && !urgent ? orderTimes(cart, { provider: p.id }, (v) => visitServices(v.jobs, provider(v.provider)?.category)).find((g) => slotsFor(p, g.date, false).some((s) => s.available)) : undefined;
    return { key: newKey(), provider: p?.id ?? 0, jobs: wanted, urgent, date: urgent ? today() : sameDay?.date ?? next?.date ?? today(), time: "", notes: "" };
  });
  const [open, setOpen] = useState(() => !draft.jobs.length);
  // Other services already holding jobs in this visit start open.
  const [extra, setExtra] = useState<CategorySlug[]>(() =>
    p && service ? servicesOf(p).filter((s) => s !== service && draft.jobs.some((j) => visitServices([j])[0] === s)) : [],
  );
  const [errors, setErrors] = useState<{ jobs?: string; time?: string; save?: string }>({});
  const [announce, setAnnounce] = useState("");
  const [added, setAdded] = useState(false);
  useTitle(p ? `${t("visitTitle")} · ${tr(p.name)}` : undefined);
  if (!p || !service) return <NotFound />;
  const c = category(service)!;
  const update = (patch: Partial<DraftVisit>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setErrors((e) => ({
      ...e,
      ...("jobs" in patch ? { jobs: undefined } : {}),
      ...("time" in patch || "date" in patch || "urgent" in patch ? { time: undefined } : {}),
      save: undefined,
    }));
  };
  // Other services this professional offers: offered here so one visit can cover both.
  const covered = coveredServices(cart.filter((v) => v.key !== draft.key));
  const others = servicesOf(p).filter((s) => s !== service);
  const suggested = others.filter((s) => queue.includes(s) && !covered.has(s) && !extra.includes(s));

  function submit() {
    const slots = slotsFor(p!, draft.date, draft.urgent);
    const timeOk = !!draft.time && slots.some((s) => s.time === draft.time && s.available);
    const e = { jobs: draft.jobs.length ? undefined : t("pickJobError"), time: timeOk ? undefined : t("pickTimeError") };
    if (e.jobs || e.time) {
      setErrors(e);
      if (e.jobs) setOpen(true);
      setTimeout(() => {
        const target = e.jobs ? 'input[name="jobs"]' : 'input[name="day"]:checked, input[name="time"]:not(:disabled)';
        document.querySelector<HTMLInputElement>(target)?.focus();
      }, 30);
      setAnnounce("");
      setTimeout(() => setAnnounce(pl("fields", [e.jobs, e.time].filter(Boolean).length)), 60);
      return;
    }
    if (!putInCart(draft)) return setErrors({ save: t("storageError") });
    if (editing) {
      notify(t("changesSaved"));
      navigate("/order");
      return;
    }
    if (joining) notify(t("joinedToast", { name: tr(p!.name) }));
    // From now on this page edits the visit that was just added, so pressing the button again can't add it twice.
    setParams({ edit: draft.key }, { replace: true });
    setAdded(true);
  }

  const cost = draft.jobs.length ? visitPrice(draft.jobs, draft.urgent) : null;
  // Times the rest of the order is booked for, offered as one tap when this professional is free then.
  const matches = orderTimes(cart, { key: draft.key, provider: p.id }, (v) => visitServices(v.jobs, provider(v.provider)?.category))
    .slice(0, 2)
    .map((g) => ({ date: g.date, time: g.time, label: servicesLabel(g.services), when: when({ ...g, urgent: false }), free: freeAt(p, g.date, g.time) }));
  const alsoPanel = (s: CategorySlug) =>
    extra.includes(s) ? (
      <JobChecklist
        key={s}
        slug={s}
        value={draft.jobs}
        onChange={(jobs) => update({ jobs })}
        legend={tr(category(s)!.name)}
        errorId={`jobs-error-${s}`}
        summary={false}
      />
    ) : (
      <div key={s} className={`also-offer svc-${s}${suggested.includes(s) ? " suggested" : ""}`}>
        <p>
          {suggested.includes(s) && <Sparkles size={16} aria-hidden="true" />}
          {suggested.includes(s) ? t("alsoOffer", { name: tr(p.name), service: tr(category(s)!.name) }) : t("alsoDoes", { service: tr(category(s)!.name) })}
        </p>
        <button
          type="button"
          className="button ghost small"
          onClick={() => {
            setExtra((x) => [...x, s]);
            setOpen(true);
          }}
        >
          <Plus size={16} aria-hidden="true" />
          {t("addServiceJobs", { service: tr(category(s)!.name) })}
        </button>
      </div>
    );

  return (
    <>
      <PageBand
        svc={c.slug}
        className="band-compact"
        before={
          <Breadcrumbs
            items={[
              { to: "/services", label: t("navServices") },
              { to: `/services/${c.slug}`, label: tr(c.name) },
              { to: `/pros/${p.id}${service !== p.category ? `?service=${service}` : ""}`, label: tr(p.name) },
            ]}
          />
        }
        title={editing ? t("editVisit") : t("visitTitle")}
        art={
          <div className="band-art-frame">
            <CategoryArt slug={c.slug} />
          </div>
        }
      >
        <Link className="who" to={`/pros/${p.id}`}>
          <Avatar p={p} size={44} />
          <span>
            <span className="who-name">{tr(p.name)}</span>
            <Rating p={p} compact />
          </span>
        </Link>
      </PageBand>

      <div className="container page narrow">
        <QueueBanner slug={c.slug} />
        {joining && (
          <p className="notice join-notice">
            <Sparkles size={16} aria-hidden="true" />
            {t("joinsVisit", { name: tr(p.name), when: when(joining) })}
          </p>
        )}
        <form
          className="panel visit-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {open ? (
            <>
              <JobChecklist
                slug={c.slug}
                value={draft.jobs}
                onChange={(jobs) => update({ jobs })}
                error={errors.jobs}
                legend={t("whatNeeded")}
                hint={t("chooseOneOrMore")}
                summary={false}
              />
              {others.map(alsoPanel)}
            </>
          ) : (
            <section className="jobs-chosen" aria-labelledby="jobs-chosen-title">
              <div className="jobs-chosen-head">
                <h2 id="jobs-chosen-title">{t("jobsChosen")}</h2>
                <button type="button" className="text-button" onClick={() => setOpen(true)}>
                  {t("change")}
                </button>
              </div>
              <p className="jobs-chosen-list">{jobsTitle(draft.jobs, c.slug)}</p>
              {others.filter((s) => suggested.includes(s)).map(alsoPanel)}
            </section>
          )}
          <p className="price-rule hint">{t("priceRule")}</p>
          <WhenPicker p={p} urgent={draft.urgent} date={draft.date} time={draft.time} onChange={update} error={errors.time} matches={matches} />
          <PhotoField value={draft.photo} onChange={(photo) => update({ photo })} />
          <TextField id="visit-notes" label={t("notes")} optional>
            <textarea id="visit-notes" rows={3} value={draft.notes} placeholder={t("notesPlaceholder")} onInput={(e) => update({ notes: e.currentTarget.value })} />
          </TextField>
          <div className="error-box" role="alert">
            {errors.save && (
              <p>
                <CircleAlert size={18} aria-hidden="true" />
                {errors.save}
              </p>
            )}
          </div>
          <p className="visually-hidden" aria-live="assertive">
            {announce}
          </p>
          <div className="action-bar in-form">
            <p className="action-summary" aria-live="polite">
              {cost !== null ? (
                <>
                  <strong>{money(cost)}</strong>
                  <span className="muted">
                    {hasInspection(draft.jobs) && `${t("repairOnSite")} · `}
                    {pl("tasks", draft.jobs.length)} · {duration(visitMinutes(draft.jobs))}
                  </span>
                </>
              ) : (
                <span className="muted">{t("chooseOneOrMore")}</span>
              )}
            </p>
            <button type="submit" className="button">
              {editing ? t("saveChanges") : joining ? t("addToVisit", { name: tr(p.name) }) : t("addToOrder")}
            </button>
          </div>
        </form>
      </div>

      {added && <AddedSheet v={draft} close={() => setAdded(false)} />}
    </>
  );
}

/** After adding: what was added, and the one most likely next step (the next ticked service, or review). */
function AddedSheet({ v, close }: { v: DraftVisit; close: () => void }) {
  const { t, tr, money, cart, queue } = useApp();
  const navigate = useNavigate();
  const when = useWhen();
  const servicesLabel = useServicesLabel();
  const p = provider(v.provider)!;
  const services = visitServices(v.jobs, p.category);
  const covered = coveredServices([...cart.filter((x) => x.key !== v.key), v]);
  const next = queue.find((s) => !covered.has(s));
  const rest = categories.filter((x) => !covered.has(x.slug));
  return (
    <Modal sheet title={t("addedTitle")} close={close}>
      <div className={`added svc-${services[0]}${services.length > 1 ? " duo" : ""}`} style={duoStyle(services)}>
        <SuccessTick />
        <div>
          <p className="added-what">{t("addedWith", { service: servicesLabel(services), name: tr(p.name) })}</p>
          <p className="muted">
            {when(v)} · {money(visitPrice(v.jobs, v.urgent))}
          </p>
        </div>
      </div>
      {next ? (
        <div className="sheet-actions">
          <button type="button" className="button" onClick={() => navigate(`/services/${next}`)}>
            {t("queueNext", { name: tr(category(next)!.name) })}
            <Forward size={18} />
          </button>
          <Link className="button ghost" to="/order">
            {t("reviewOrder")}
          </Link>
        </div>
      ) : (
        <>
          <h3 className="sheet-sub">{t("anythingElse")}</h3>
          <ul className="chips">
            {rest.map((x) => (
              <li key={x.slug}>
                <Link className={`chip svc-${x.slug}`} to={`/services/${x.slug}`}>
                  <span className="chip-dot" aria-hidden="true" />
                  {tr(x.name)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="sheet-actions">
            <Link className="button" to="/order">
              {t("reviewOrder")}
              <Forward size={18} />
            </Link>
          </div>
        </>
      )}
    </Modal>
  );
}
