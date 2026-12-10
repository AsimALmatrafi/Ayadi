import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarClock, MapPin, Phone, RotateCcw, Star, User, XCircle } from "lucide-react";
import { category, provider, visitServices } from "../content";
import { allVisits, at, canChange, formatDate, isLateCancel, liveStatus, nextAvailable, today, type Order, type Visit } from "../data";
import { useApp, useTitle } from "../hooks/context";
import { matchesFilter, visitFilters, type VisitFilter } from "../utils/bookings";
import { EmptyArt, SuccessTick } from "../components/art";
import { addressLine, CopyReference, duoStyle, StatusBadge, Timeline, UrgentBadge, useJobsTitle, useServicesLabel, useWhen, VisitArt, VisitBlock, VisitCard } from "../components/BookingUI";
import { sumPrices } from "../components/pros";
import { WhenPicker } from "../components/visit";
import { Breadcrumbs, Empty, FieldError, Forward, Modal, NotFound, PageBand, StarInput, TextField } from "../components/ui";

const filterLabel = { all: "fAll", upcoming: "fUpcoming", completed: "fCompleted", cancelled: "fCancelled" } as const;

/** Orders with something coming up first (soonest first), then the rest, newest first. */
function sortOrders(orders: Order[], now = Date.now()) {
  const soonest = (o: Order) => Math.min(...o.visits.filter((v) => matchesFilter(v, "upcoming", now)).map((v) => at(v.date, v.time)));
  return [...orders].sort((a, b) => {
    const sa = soonest(a),
      sb = soonest(b);
    if (sa !== sb) return sa - sb;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function Bookings() {
  const { t, lang, pl, money, orders } = useApp();
  const [filter, setFilter] = useState<VisitFilter>("all");
  useTitle(t("bookingsTitle"));
  const visits = allVisits(orders);
  const groups = sortOrders(orders)
    .map((o) => ({ o, list: [...o.visits].sort((a, b) => at(a.date, a.time) - at(b.date, b.time)).filter((v) => matchesFilter(v, filter)) }))
    .filter((g) => g.list.length);
  return (
    <>
      <PageBand title={t("bookingsTitle")} lead={t("bookingsBody")} art={<div className="band-art-frame"><EmptyArt kind="bookings" /></div>} />
      <div className="container page narrow">
        {visits.length === 0 ? (
          <Empty art="bookings" title={t("emptyBookingsTitle")} body={t("emptyBookingsBody")}>
            <Link className="button" to="/services">
              {t("findService")}
            </Link>
          </Empty>
        ) : (
          <>
            <div className="chips filter-row" role="group" aria-label={t("bookingsTitle")}>
              {visitFilters.map((f) => (
                <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {t(filterLabel[f])}
                  <span className="chip-count">{visits.filter((v) => matchesFilter(v, f)).length}</span>
                </button>
              ))}
            </div>
            {groups.length ? (
              <div className="order-groups">
                {groups.map(({ o, list }) => (
                  <section key={o.id} className="order-group" aria-labelledby={`o-${o.id}`}>
                    <header className="order-group-head">
                      <h2 id={`o-${o.id}`}>{t("orderHeading", { ref: o.id })}</h2>
                      <span className="muted">{t("placedOn", { date: formatDate(o.createdAt.slice(0, 10), lang, "short") })}</span>
                      {o.sample && <span className="badge neutral">{t("sample")}</span>}
                      <OrderTotal visits={o.visits.filter((v) => !v.cancelled)} pl={pl} money={money} />
                    </header>
                    <div className="booking-list">
                      {list.map((v) => (
                        <VisitCard key={v.id} v={v} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <Empty art="bookings" title={t("emptyFilterTitle")} body={t("emptyFilterBody")} />
            )}
          </>
        )}
      </div>
    </>
  );
}

/** What the order comes to now: cancelled visits drop out of the count and the total. */
function OrderTotal({ visits, pl, money }: { visits: Visit[] } & Pick<ReturnType<typeof useApp>, "pl" | "money">) {
  if (!visits.length) return null;
  return (
    <span className="order-total">
      {pl("visits", visits.length)} · <b>{money(sumPrices(visits))}</b>
    </span>
  );
}

export function Confirmation() {
  const { id } = useParams();
  const { t, orders } = useApp();
  const o = orders.find((x) => x.id === id);
  useTitle(o ? t("confirmedTitle") : undefined);
  if (!o) return <NotFound />;
  return (
    <div className="container page narrow">
      <section className="confirm play">
        <SuccessTick />
        <h1 className="t">{t("confirmedTitle")}</h1>
        <p className="t lead">{t("confirmedBody")}</p>
        <div className="t confirm-ref">
          <CopyReference reference={o.id} />
        </div>
        <section className="t visit-list compact" aria-labelledby="confirmed-visits">
          <h2 id="confirmed-visits" className="visually-hidden">
            {t("reviewVisits")}
          </h2>
          {o.visits.map((v) => (
            <VisitBlock key={v.id} v={v} />
          ))}
        </section>
        <div className="confirm-actions t">
          <Link className="button" to="/bookings">
            {t("viewBookings")}
            <Forward size={18} />
          </Link>
          <Link className="button ghost" to="/">
            {t("backHome")}
          </Link>
        </div>
      </section>
    </div>
  );
}

function RatePanel({ v, o }: { v: Visit; o: Order }) {
  const { t, tr, orders, saveOrders, notify } = useApp();
  const p = provider(v.provider)!;
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState(false);
  if (v.rating)
    return (
      <section className="panel rated-panel" aria-labelledby="rated-title">
        <h2 id="rated-title" className="panel-title">
          {t("yourRating")}
        </h2>
        <p className="rated big">
          <span aria-hidden="true">
            {"★".repeat(v.rating.stars)}
            <span className="faint">{"★".repeat(5 - v.rating.stars)}</span>
          </span>
          <span className="visually-hidden">{t("starsLabel", { n: v.rating.stars })}</span>
        </p>
        {v.rating.comment && <p className="rated-comment">“{v.rating.comment}”</p>}
      </section>
    );
  return (
    <form
      className="panel rate-panel"
      aria-labelledby="rate-title"
      onSubmit={(e) => {
        e.preventDefault();
        if (!stars) return setError(true);
        const rating = { stars, comment: comment.trim(), date: today() };
        saveOrders(orders.map((x) => (x.id === o.id ? { ...x, visits: x.visits.map((y) => (y.id === v.id ? { ...y, rating } : y)) } : x)));
        notify(t("thanksRating", { name: tr(p.name) }));
      }}
    >
      <h2 id="rate-title" className="panel-title">
        <Star size={20} aria-hidden="true" />
        {t("rateTitle", { name: tr(p.name) })}
      </h2>
      <p className="muted">{t("rateBody")}</p>
      <StarInput
        name={`stars-${v.id}`}
        value={stars}
        onChange={(n) => {
          setStars(n);
          setError(false);
        }}
      />
      {error && <FieldError>{t("ratePick")}</FieldError>}
      <TextField id="rate-comment" label={t("rateComment")} optional>
        <textarea id="rate-comment" rows={3} value={comment} onInput={(e) => setComment(e.currentTarget.value)} />
      </TextField>
      <div className="form-actions start">
        <button type="submit" className="button">
          {t("rateSubmit")}
        </button>
      </div>
    </form>
  );
}

export function VisitDetails() {
  const { id } = useParams();
  const { t, tr, lang, orders, saveOrders, notify } = useApp();
  const [dialog, setDialog] = useState<"cancel" | "reschedule" | null>(null);
  const [slot, setSlot] = useState({ date: "", time: "" });
  const [slotError, setSlotError] = useState(false);
  const jobsTitle = useJobsTitle();
  const when = useWhen();
  const o = orders.find((x) => x.visits.some((v) => v.id === id));
  const v = o?.visits.find((x) => x.id === id);
  const servicesLabel = useServicesLabel();
  useTitle(v ? jobsTitle(v.jobs, v.category) : undefined);
  if (!o || !v) return <NotFound />;
  const p = provider(v.provider)!;
  const services = visitServices(v.jobs, v.category);
  const c = category(services[0])!;
  const status = liveStatus(v);
  const change = (patch: Partial<Visit>) =>
    saveOrders(orders.map((x) => (x.id === o.id ? { ...x, visits: x.visits.map((y) => (y.id === v.id ? { ...y, ...patch } : y)) } : x)));
  const others = o.visits.filter((x) => x.id !== v.id);
  const again = `/visit/${p.id}?${services[0] !== p.category ? `service=${services[0]}&` : ""}jobs=${v.jobs.join(",")}`;

  return (
    <>
      <PageBand
        svc={c.slug}
        className={`band-compact${services.length > 1 ? " band-duo" : ""}`}
        style={duoStyle(services)}
        before={
          <>
            <Breadcrumbs items={[{ to: "/bookings", label: t("bookingsTitle") }, { label: v.id }]} />
            <div className="booking-badges">
              <StatusBadge status={status} />
              {v.urgent && <UrgentBadge />}
              {!!v.rescheduled && status === "Confirmed" && <span className="badge neutral">{t("rescheduledNote")}</span>}
              {o.sample && <span className="badge neutral">{t("sample")}</span>}
            </div>
          </>
        }
        title={jobsTitle(v.jobs, c.slug)}
        art={
          <div className={`band-art-frame${services.length > 1 ? " duo-frame" : ""}`}>
            <VisitArt services={services} />
          </div>
        }
      >
        <CopyReference reference={v.id} />
      </PageBand>

      <div className="container page narrow">
        {status === "Completed" && <RatePanel v={v} o={o} />}

        <section className="panel">
          <h2 className="panel-title">{t("progressTitle")}</h2>
          <Timeline status={status} />
        </section>

        <section className="panel" aria-labelledby="visit-summary">
          <h2 id="visit-summary" className="visually-hidden">
            {t("reviewVisits")}
          </h2>
          <VisitBlock v={v}>{v.notes && <p className="visit-notes">“{v.notes}”</p>}</VisitBlock>
          {!o.sample && (
            <ul className="contact-lines">
              <li>
                <User size={16} aria-hidden="true" />
                {o.name}
              </li>
              <li>
                <Phone size={16} aria-hidden="true" />
                <bdi dir="ltr">{o.phone}</bdi>
              </li>
              <li>
                <MapPin size={16} aria-hidden="true" />
                {addressLine(o, t, lang)}
              </li>
            </ul>
          )}
          {others.length > 0 && (
            <p className="part-of muted">
              {t("partOfOrder", { ref: o.id })}:{" "}
              {others.map((x, i) => (
                <span key={x.id}>
                  {i > 0 && " · "}
                  <Link to={`/bookings/${x.id}`}>{servicesLabel(visitServices(x.jobs, x.category))}</Link>
                </span>
              ))}
            </p>
          )}
        </section>

        <div className="form-actions start">
          {canChange(v) && (
            <button
              type="button"
              className="button ghost"
              onClick={() => {
                const next = nextAvailable(p);
                setSlot({ date: next?.date ?? today(), time: "" });
                setSlotError(false);
                setDialog("reschedule");
              }}
            >
              <CalendarClock size={18} aria-hidden="true" />
              {t("reschedule")}
            </button>
          )}
          <Link className="button ghost" to={again}>
            <RotateCcw size={18} aria-hidden="true" />
            {t("bookAgain")}
          </Link>
          {canChange(v) && (
            <button type="button" className="button danger-ghost" onClick={() => setDialog("cancel")}>
              <XCircle size={18} aria-hidden="true" />
              {t("cancelVisit")}
            </button>
          )}
        </div>
      </div>

      {dialog === "cancel" && (
        <Modal title={t("cancelTitle")} close={() => setDialog(null)}>
          <p>{t("cancelBody", { name: tr(p.name) })}</p>
          {isLateCancel(v) && <p className="notice">{t("cancelLate")}</p>}
          <div className="form-actions">
            <button type="button" className="button ghost" onClick={() => setDialog(null)}>
              {t("keepVisit")}
            </button>
            <button
              type="button"
              className="button danger"
              onClick={() => {
                change({ cancelled: true });
                setDialog(null);
                notify(t("cancelledToast"));
              }}
            >
              {t("yesCancel")}
            </button>
          </div>
        </Modal>
      )}
      {dialog === "reschedule" && (
        <Modal sheet title={t("rescheduleTitle")} close={() => setDialog(null)}>
          <p className="muted">{t("rescheduleBody", { name: tr(p.name) })}</p>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!slot.time) return setSlotError(true);
              change({ date: slot.date, time: slot.time, urgent: false, rescheduled: (v.rescheduled ?? 0) + 1 });
              setDialog(null);
              notify(t("rescheduledToast", { when: when({ ...slot, urgent: false }) }));
            }}
          >
            <WhenPicker
              p={p}
              urgent={false}
              allowUrgent={false}
              date={slot.date}
              time={slot.time}
              error={slotError ? t("pickTimeError") : undefined}
              onChange={(patch) => {
                setSlot((s) => ({ date: patch.date ?? s.date, time: patch.time ?? (patch.date ? "" : s.time) }));
                setSlotError(false);
              }}
            />
            <div className="form-actions">
              <button type="button" className="button ghost" onClick={() => setDialog(null)}>
                {t("keepVisit")}
              </button>
              <button type="submit" className="button">
                {t("confirmNewTime")}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
