import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, CircleAlert, Pencil, Plus, Trash2 } from "lucide-react";
import { categories, hasInspection, provider, visitServices } from "../content";
import { addDays, commonTimes, dayNumber, formatDate, formatTime, slotsFor, today, weekday, type DraftVisit } from "../data";
import { useApp, useTitle } from "../hooks/context";
import { EmptyArt } from "../components/art";
import { VisitBlock } from "../components/BookingUI";
import { coveredServices, sumPrices } from "../components/pros";
import { Empty, Forward, PageBand, Steps } from "../components/ui";

/** A visit can go stale in the basket: its time passes or gets taken. Checked again at checkout. */
export const visitTimeOk = (v: DraftVisit, now = Date.now()) =>
  !!v.time && slotsFor(provider(v.provider)!, v.date, v.urgent, now).some((s) => s.time === v.time && s.available);

export function useCheckoutSteps() {
  const { t } = useApp();
  return [t("stepOrder"), t("stepConfirm")];
}

/**
 * One time for every scheduled visit, when the professionals' free times overlap. Usually that's already been
 * chosen while planning ("Same time as your … visit"); then this only confirms it, with a way to change it for
 * everyone. The switch appears only when the visits are at different times.
 */
function SameTime() {
  const { t, lang, cart, setCart, notify } = useApp();
  const scheduled = cart.filter((v) => !v.urgent);
  const pros = scheduled.map((v) => provider(v.provider)!);
  const days = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => addDays(today(), i))
        .map((d) => ({ d, times: commonTimes(pros, d) }))
        .filter((x) => x.times.length),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pros.map((p) => p.id).join()],
  );
  const shared = scheduled.every((v) => v.date === scheduled[0].date && v.time === scheduled[0].time) && !!scheduled[0]?.time;
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState(() => (shared && days.some((x) => x.d === scheduled[0].date) ? scheduled[0].date : days[0]?.d ?? ""));
  const times = days.find((x) => x.d === day)?.times ?? [];
  if (scheduled.length < 2) return null;
  return (
    <section className="panel same-time" aria-labelledby="same-title">
      <h2 id="same-title" className="panel-title">
        {shared ? t("sameTimeShared") : t("sameTimeTitle")}
      </h2>
      {shared ? (
        <p className="same-status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{`${formatDate(scheduled[0].date, lang)} · ${formatTime(scheduled[0].time, lang)}`}</span>
          {!open && (
            <button type="button" className="text-button" onClick={() => setOpen(true)}>
              {t("changeForAll")}
            </button>
          )}
        </p>
      ) : (
        <>
          <p className="muted">{t("sameTimeBody")}</p>
          <label className="switch">
            <input type="checkbox" checked={open} onChange={(e) => setOpen(e.currentTarget.checked)} />
            <span className="switch-track" aria-hidden="true" />
            <span>{t("sameTimeToggle")}</span>
          </label>
        </>
      )}
      {open &&
        (days.length ? (
          <div className="same-pick">
            <fieldset className="choice-group">
              <legend>{t("chooseDay")}</legend>
              <div className="day-strip">
                {days.map(({ d }) => (
                  <label key={d} className="day">
                    <input type="radio" name="same-day" checked={day === d} onChange={() => setDay(d)} />
                    <span className="day-top">{d === today() ? t("today") : d === addDays(today(), 1) ? t("tomorrow") : weekday(d, lang)}</span>
                    <span className="day-num">{dayNumber(d)}</span>
                    <span className="day-sub" />
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="choice-group">
              <legend>{t("chooseTime")}</legend>
              <div className="time-grid">
                {times.map((time) => (
                  <label key={time} className="time">
                    <input
                      type="radio"
                      name="same-time"
                      checked={shared && scheduled[0].date === day && scheduled[0].time === time}
                      onChange={() => {
                        setCart(cart.map((v) => (v.urgent ? v : { ...v, date: day, time })));
                        notify(t("sameTimeSet", { when: `${formatDate(day, lang)} · ${formatTime(time, lang)}` }));
                      }}
                    />
                    <span>
                      <bdi>{formatTime(time, lang)}</bdi>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            {cart.some((v) => v.urgent) && <p className="hint">{t("sameTimeUrgent")}</p>}
          </div>
        ) : (
          <p className="notice">{t("sameTimeNone")}</p>
        ))}
    </section>
  );
}

export function Order() {
  const { t, tr, pl, money, cart, setCart, removeFromCart, notify } = useApp();
  const steps = useCheckoutSteps();
  useTitle(t("orderTitle"));
  const [tried, setTried] = useState(false);
  const stale = cart.filter((v) => !visitTimeOk(v));
  const covered = coveredServices(cart);
  const missing = categories.filter((c) => !covered.has(c.slug));
  const total = sumPrices(cart);

  if (!cart.length)
    return (
      <>
        <PageBand className="band-compact" title={t("orderTitle")} art={<div className="band-art-frame"><EmptyArt kind="order" /></div>} />
        <div className="container page narrow">
          <Empty art="order" title={t("orderEmptyTitle")} body={t("orderEmptyBody")}>
            <Link className="button" to="/services">
              {t("findService")}
            </Link>
          </Empty>
        </div>
      </>
    );

  return (
    <>
      <PageBand className="band-compact" title={t("orderTitle")} lead={t("orderBody")} art={<div className="band-art-frame"><EmptyArt kind="order" /></div>}>
        <Steps labels={steps} current={0} />
      </PageBand>
      <div className="container page narrow">
        <section aria-labelledby="visits-title">
          <h2 id="visits-title" className="block-title">
            {pl("visits", cart.length)}
          </h2>
          <div className="visit-list">
            {cart.map((v) => {
              const p = provider(v.provider)!;
              const bad = !visitTimeOk(v);
              return (
                <VisitBlock
                  key={v.key}
                  v={v}
                  actions={
                    <>
                      <Link
                        className="button ghost small"
                        to={`/visit/${v.provider}?service=${visitServices(v.jobs, p.category)[0]}&edit=${v.key}`}
                        aria-label={`${t("edit")}: ${tr(p.name)}`}
                      >
                        <Pencil size={16} aria-hidden="true" />
                        {t("edit")}
                      </Link>
                      <button
                        type="button"
                        className="text-button danger-text"
                        aria-label={`${t("remove")}: ${tr(p.name)}`}
                        onClick={() => {
                          const before = cart;
                          removeFromCart(v.key);
                          notify(t("removedToast"), () => setCart(before));
                        }}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        {t("remove")}
                      </button>
                    </>
                  }
                >
                  {bad && (tried || v.time) && (
                    <p className="field-error">
                      <CircleAlert size={16} aria-hidden="true" />
                      {v.time ? t("slotTaken", { name: tr(p.name) }) : t("pickTimeError")}
                    </p>
                  )}
                </VisitBlock>
              );
            })}
          </div>
          {cart.some((v) => hasInspection(v.jobs)) && <p className="hint inspection-total">{t("inspectionTotal")}</p>}
        </section>

        <SameTime />

        {missing.length > 0 && (
          <section className="panel add-more" aria-labelledby="add-title">
            <h2 id="add-title" className="panel-title">
              <Plus size={18} aria-hidden="true" />
              {t("addAnother")}
            </h2>
            <ul className="chips">
              {missing.map((c) => (
                <li key={c.slug}>
                  <Link className={`chip svc-${c.slug}`} to={`/services/${c.slug}`}>
                    <span className="chip-dot" aria-hidden="true" />
                    {tr(c.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="action-bar">
          <p className="action-summary">
            <span className="muted">{t("estimatedTotal")}</span>
            <strong>{money(total)}</strong>
          </p>
          {stale.length ? (
            <button
              type="button"
              className="button"
              onClick={() => {
                setTried(true);
                document.querySelector<HTMLElement>(".visit-block .field-error")?.scrollIntoView({ block: "center" });
              }}
            >
              {t("continueCheckout")}
              <Forward size={18} />
            </button>
          ) : (
            <Link className="button" to="/checkout">
              {t("continueCheckout")}
              <Forward size={18} />
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
