import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CalendarCheck, CircleAlert, Pencil, User } from "lucide-react";
import { hasInspection, provider, visitServices } from "../content";
import { keys, read, type Contact, type Order as OrderT } from "../data";
import { useApp, useTitle } from "../hooks/context";
import { createReference } from "../utils/bookings";
import { type LocationField } from "../utils/location";
import { detailFields, normalizePhone, validateDetails, type DetailField } from "../utils/validation";
import { VisitBlock } from "../components/BookingUI";
import { LocationFields } from "../components/LocationFields";
import { PageBand, Steps, TextField, describedBy } from "../components/ui";
import { EmptyArt } from "../components/art";
import { useCheckoutSteps, visitTimeOk } from "./Order";
import { sumPrices } from "../components/pros";

/**
 * One page: contact details once for the whole order, the visits being confirmed right under them, and one
 * Confirm button. Nothing is booked until that button (H5 error prevention); everything being confirmed is
 * on screen when it's pressed (recognition, not recall), and a returning customer's details are filled in.
 */
export default function Checkout() {
  const { t, tr, pl, money, cart, setCart, setQueue, contact, setContact, orders, saveOrders } = useApp();
  const steps = useCheckoutSteps();
  const navigate = useNavigate();
  const [details, setDetails] = useState<Contact>(contact);
  const [touched, setTouched] = useState<Partial<Record<DetailField, boolean>>>({});
  const [announce, setAnnounce] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useTitle(t("checkoutTitle"));

  if (!cart.length && !busy) return <Navigate to="/order" replace />;
  const total = sumPrices(cart);
  const errors = validateDetails(details);
  const fieldError = (f: DetailField) => (touched[f] && errors[f] ? t(errors[f]!) : undefined);
  const update = (patch: Partial<Contact>) => {
    setDetails((d) => ({ ...d, ...patch }));
    setError("");
  };

  async function confirm() {
    if (busy) return;
    const invalid = detailFields.filter((f) => errors[f]);
    if (invalid.length) {
      setTouched(Object.fromEntries(detailFields.map((f) => [f, true])));
      document.getElementById(`details-${invalid[0]}`)?.focus();
      setAnnounce("");
      setTimeout(() => setAnnounce(pl("fields", invalid.length)), 60);
      return;
    }
    const stale = cart.find((v) => !visitTimeOk(v));
    if (stale) {
      setError(t("slotTaken", { name: tr(provider(stale.provider)!.name) }));
      return;
    }
    const clean = { ...details, phone: normalizePhone(details.phone) };
    setDetails(clean);
    setContact(clean);
    setBusy(true);
    await new Promise((r) => setTimeout(r, 450));
    const latest = read<OrderT[]>(keys.orders, orders);
    const id = createReference(latest);
    const order: OrderT = {
      ...clean,
      id,
      createdAt: new Date().toISOString(),
      visits: cart.map((v, i) => ({ ...v, id: `${id}-${i + 1}`, orderId: id, category: visitServices(v.jobs, provider(v.provider)!.category)[0] })),
    };
    if (!saveOrders([order, ...latest])) {
      setBusy(false);
      setError(t("storageError"));
      return;
    }
    setCart([]);
    setQueue([]);
    navigate(`/confirmation/${id}`, { replace: true });
  }

  return (
    <>
      <PageBand className="band-compact" title={t("checkoutTitle")} art={<div className="band-art-frame"><EmptyArt kind="order" /></div>}>
        <Steps labels={steps} current={1} links={["/order"]} />
      </PageBand>
      <div className="container page narrow">
        <form
          className="checkout"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            confirm();
          }}
        >
          <section className="panel" aria-labelledby="details-title">
            <h2 id="details-title" className="panel-title">
              <User size={18} aria-hidden="true" />
              {t("stepDetails")}
            </h2>
            <div className="grid-2">
              <TextField id="details-name" label={t("name")} error={fieldError("name")}>
                <input
                  id="details-name"
                  value={details.name}
                  autoComplete="name"
                  onInput={(e) => update({ name: e.currentTarget.value })}
                  onBlur={() => setTouched((x) => ({ ...x, name: true }))}
                  aria-invalid={fieldError("name") ? true : undefined}
                  aria-describedby={describedBy("details-name", false, !!fieldError("name"))}
                />
              </TextField>
              <TextField id="details-phone" label={t("phone")} hint={t("phoneHint")} error={fieldError("phone")}>
                <input
                  id="details-phone"
                  type="tel"
                  dir="ltr"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="05X XXX XXXX"
                  value={details.phone}
                  onInput={(e) => update({ phone: e.currentTarget.value })}
                  onBlur={() => setTouched((x) => ({ ...x, phone: true }))}
                  aria-invalid={fieldError("phone") ? true : undefined}
                  aria-describedby={describedBy("details-phone", true, !!fieldError("phone"))}
                />
              </TextField>
            </div>
            <LocationFields
              value={details.location}
              onChange={(location) => update({ location })}
              errors={Object.fromEntries(
                (["district", "street", "building", "shortCode"] as LocationField[]).filter((f) => touched[f] && errors[f]).map((f) => [f, errors[f]]),
              )}
              onBlur={(f) => setTouched((x) => ({ ...x, [f]: true }))}
            />
            <p className="hint saved">{t("savedDraft")}</p>
          </section>

          <section className="panel review" aria-labelledby="rv-visits">
            <div className="review-head-row">
              <h2 id="rv-visits" className="panel-title">
                <CalendarCheck size={18} aria-hidden="true" />
                {t("reviewVisits")} <span className="muted">({cart.length})</span>
              </h2>
              <Link className="text-button" to="/order">
                <Pencil size={16} aria-hidden="true" />
                {t("editVisits")}
              </Link>
            </div>
            <div className="visit-list compact">
              {cart.map((v) => (
                <VisitBlock key={v.key} v={v}>
                  {v.notes && <p className="visit-notes">“{v.notes}”</p>}
                </VisitBlock>
              ))}
            </div>
            <div className="total-row">
              <span>{t("estimatedTotal")}</span>
              <span className="total-value">
                <strong>{money(total)}</strong>
              </span>
            </div>
            <p className="hint">{t("payAfter")}</p>
            {cart.some((v) => hasInspection(v.jobs)) && <p className="hint">{t("inspectionTotal")}</p>}
          </section>

          <div className="error-box" role="alert">
            {error && (
              <p>
                <CircleAlert size={18} aria-hidden="true" />
                {error}
                {error !== t("storageError") && (
                  <Link className="text-button" to="/order">
                    {t("stepOrder")}
                  </Link>
                )}
              </p>
            )}
          </div>
          <p className="visually-hidden" aria-live="assertive">
            {announce}
          </p>

          <div className="form-actions">
            <Link className="button ghost" to="/order">
              {t("back")}
            </Link>
            <button type="submit" className="button cta-confirm" disabled={busy}>
              {busy ? t("confirming") : t("confirmOrder")}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
