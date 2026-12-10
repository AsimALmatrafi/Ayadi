import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Link2, ShoppingBag, Sparkles, Zap } from "lucide-react";
import { category, provider, visitPrice, visitServices, type CategorySlug, type Provider } from "../content";
import { addDays, availableToday, formatTime, nextAvailable, today, type DraftVisit } from "../data";
import { useApp } from "../hooks/context";
import { Avatar, Forward, Rating, Verified } from "./ui";
export function useNextLabel() {
  const { t, lang } = useApp();
  return (p: Provider) => {
    const next = nextAvailable(p);
    if (!next) return "";
    const time = formatTime(next.time, lang);
    if (next.date === today()) return t("todayAt", { t: time });
    if (next.date === addDays(today(), 1)) return t("tomorrowAt", { t: time });
    return (
      new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { weekday: "short", day: "numeric", month: "short" }).format(
        new Date(`${next.date}T12:00`),
      ) + `, ${time}`
    );
  };
}

/** The services an order already covers (a visit can cover more than one). */
export const coveredServices = (cart: DraftVisit[]) => new Set(cart.flatMap((v) => visitServices(v.jobs, provider(v.provider)?.category)));

/** Total for a set of visits. */
export const sumPrices = (visits: DraftVisit[]) => visits.reduce((sum, v) => sum + visitPrice(v.jobs, v.urgent), 0);

/**
 * A professional in a list. The whole card opens the profile (to read reviews and policies); "Choose time" goes
 * straight to planning the visit, so someone who has already decided skips a page.
 * `slug` is the service being browsed (a professional can offer two); `note` highlights why they're first.
 * A `quiet` note (free at the order's time) is a plain line, not a highlighted card: several can be true at once.
 */
export function ProCard({
  p,
  jobs = [],
  urgent,
  slug,
  note,
  quiet = false,
}: {
  p: Provider;
  jobs?: string[];
  urgent?: boolean;
  slug?: CategorySlug;
  note?: string;
  quiet?: boolean;
}) {
  const { t, tr, pl } = useApp();
  const next = useNextLabel();
  const service = slug ?? p.category;
  const search = new URLSearchParams();
  if (service !== p.category) search.set("service", service);
  if (jobs.length) search.set("jobs", jobs.join(","));
  if (urgent) search.set("urgent", "1");
  const query = search.toString();
  const sameDay = availableToday(p);
  const others = [p.category, ...p.also].filter((s) => s !== service);
  return (
    <article className={`pro-card svc-${p.category}${note && !quiet ? " highlighted" : ""}`} style={{ viewTransitionName: `pro-${p.id}` }}>
      <Avatar p={p} size={56} />
      <div className="pro-main">
        <h3>
          <Link className="stretched" to={`/pros/${p.id}${query ? `?${query}` : ""}`}>
            {tr(p.name)}
          </Link>
        </h3>
        <p className="pro-meta">
          <Rating p={p} compact />
          <span className="dot" aria-hidden="true" />
          <span>{pl("yearsShort", p.years)}</span>
          <Verified />
        </p>
        <p className={`pro-next${sameDay ? " today" : ""}`}>
          {sameDay ? (
            <>
              <Zap size={14} aria-hidden="true" />
              {t("availableToday")}
            </>
          ) : (
            t("nextAvailable", { d: next(p) })
          )}
        </p>
        {note ? (
          <p className={`pro-note${quiet ? " quiet" : ""}`}>
            {quiet ? <Link2 size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
            {note}
          </p>
        ) : (
          others.length > 0 && <p className="pro-also">{t("alsoDoes", { service: others.map((s) => tr(category(s)!.name)).join(" + ") })}</p>
        )}
      </div>
      <div className="pro-side">
        <Link className="button small pro-book" to={`/visit/${p.id}${query ? `?${query}` : ""}`}>
          {urgent && <Zap size={15} aria-hidden="true" />}
          {urgent ? t("bookToday") : jobs.length ? t("chooseTimeShort") : t("bookShort")}
          <span className="visually-hidden">{` · ${tr(p.name)}`}</span>
        </Link>
      </div>
      <Forward size={18} />
    </article>
  );
}

/**
 * One bottom bar, two jobs, in priority order: services you've ticked (Continue), then the order you're
 * building. While it shows, the page
 * gets extra room at the bottom so the bar never covers the last lines.
 */
export function Dock() {
  const { t, tr, pl, money, picks, clearPicks, setQueue, cart } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const browsing = /^\/($|services|pros|help)/.test(pathname);
  const kind = picks.length && /^\/($|services$)/.test(pathname) ? "picks" : cart.length && browsing ? "order" : null;
  useEffect(() => {
    document.body.classList.toggle("has-dock", !!kind);
    return () => document.body.classList.remove("has-dock");
  }, [kind]);
  if (kind === "picks")
    return (
      <div className="dock" role="region" aria-label={pl("picked", picks.length)}>
        <div className="dock-dots" aria-hidden="true">
          {picks.map((s) => (
            <span key={s} className={`dock-dot svc-${s}`} />
          ))}
        </div>
        <p className="dock-text" aria-live="polite">
          <b>{pl("picked", picks.length)}</b>
          <span>{picks.map((s) => tr(category(s)!.name)).join(" · ")}</span>
        </p>
        <button type="button" className="text-button" onClick={clearPicks}>
          {t("clear")}
        </button>
        <button
          type="button"
          className="button small"
          onClick={() => {
            const covered = coveredServices(cart);
            const first = picks.find((s) => !covered.has(s));
            setQueue(picks);
            clearPicks();
            navigate(first ? `/services/${first}` : "/order");
          }}
        >
          {t("continue")}
          <Forward size={16} />
        </button>
      </div>
    );
  if (kind === "order")
    return (
      <div className="dock" role="region" aria-label={t("order")}>
        <span className="dock-icon" aria-hidden="true">
          <ShoppingBag size={20} />
        </span>
        <p className="dock-text">
          <b>{t("order")}</b>
          <span>
            {pl("visits", cart.length)} · {money(sumPrices(cart))}
          </span>
        </p>
        <Link className="button small" to="/order">
          {t("review")}
          <Forward size={16} />
        </Link>
      </div>
    );
  return null;
}
