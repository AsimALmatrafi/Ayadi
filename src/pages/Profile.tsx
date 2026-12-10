import { useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Briefcase, Check, CircleDollarSign, Clock, Languages, MessageCircle, ShieldCheck, Star, Undo2, Wallet, Zap } from "lucide-react";
import { category, offers, provider, servicesOf, visitMinutes, visitPrice, type CategorySlug, type Provider } from "../content";
import { allVisits, availableToday, formatMonthYear } from "../data";
import { useApp, useTitle } from "../hooks/context";
import { useScrollProgress } from "../hooks/scroll";
import { CategoryArt } from "../components/art";
import { useNextLabel } from "../components/pros";
import { Avatar, Breadcrumbs, Forward, NotFound, PageBand, Rating, Verified } from "../components/ui";

function Stars({ n, size = 16 }: { n: number; size?: number }) {
  return (
    <span className="stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill="currentColor" className={i <= Math.round(n) ? "on" : ""} />
      ))}
    </span>
  );
}

/** This professional's prices, per service. Read-only: jobs are chosen once, on the service or visit page. */
function PriceList({ p, slug, chosen }: { p: Provider; slug: CategorySlug; chosen: string[] }) {
  const { t, tr, money, duration } = useApp();
  return (
    <ul className="price-list">
      {category(slug)!.jobs.map((j) => {
        const on = chosen.includes(j.id);
        return (
          <li key={j.id} className={on ? "selected" : undefined}>
            <div className="price-job">
              <p className="job-name">
                {tr(j.name)}
                {on && (
                  <span className="chosen-tag">
                    <Check size={14} aria-hidden="true" />
                    {t("selected")}
                  </span>
                )}
              </p>
              <p className="muted">
                {tr(j.desc)} · {duration(j.mins)}
              </p>
              {j.visit && <p className="job-note">{t("inspectionNote")}</p>}
            </div>
            <div className="price-amount">
              <b>{money(j.price)}</b>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Profile() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const p = provider(id);
  const { t, tr, pl, money, duration, lang, orders, reducedMotion, stats } = useApp();
  const next = useNextLabel();
  const band = useRef<HTMLElement>(null);
  useScrollProgress(band, reducedMotion, undefined, [id]);
  useTitle(p ? tr(p.name) : undefined);
  if (!p) return <NotFound />;
  const asked = params.get("service") as CategorySlug | null;
  const service = asked && offers(p, asked) ? asked : p.category;
  const services = [service, ...servicesOf(p).filter((s) => s !== service)];
  const c = category(service)!;
  const jobs = (params.get("jobs") || "").split(",").filter((j) => services.some((s) => category(s)!.jobs.some((x) => x.id === j)));
  const sameDay = availableToday(p);
  const urgent = params.get("urgent") === "1" && sameDay;
  const visitHref = (today = false) => {
    const q = new URLSearchParams();
    if (service !== p.category) q.set("service", service);
    if (jobs.length) q.set("jobs", jobs.join(","));
    if (today) q.set("urgent", "1");
    const s = q.toString();
    return `/visit/${p.id}${s ? `?${s}` : ""}`;
  };
  const mine = allVisits(orders).filter((v) => v.provider === p.id && v.rating);
  const { rating, reviewCount } = stats(p);
  const langName = { ar: t("langAr"), en: t("langEn"), ur: t("langUr") };
  // A price only once there's something to price: the chosen jobs (and the same-day fee, if chosen).
  const cost = jobs.length ? visitPrice(jobs, urgent) : null;
  const primary = urgent ? visitHref(true) : visitHref();

  return (
    <>
      <PageBand
        ref={band}
        svc={c.slug}
        className="band-parallax band-profile"
        before={
          <>
            <Breadcrumbs
              items={[
                { to: "/services", label: t("navServices") },
                { to: `/services/${c.slug}${jobs.length ? `?jobs=${jobs.join(",")}` : ""}`, label: tr(c.name) },
                { label: tr(p.name) },
              ]}
            />
            <div className="profile-id">
              <Avatar p={p} size={88} />
              <p className="kicker">{services.map((s) => tr(category(s)!.name)).join(" · ")}</p>
            </div>
          </>
        }
        title={tr(p.name)}
        art={
          <div className="band-art-frame">
            <CategoryArt slug={c.slug} />
          </div>
        }
      >
        <p className="profile-meta">
          <Rating p={p} />
          <Verified />
        </p>
      </PageBand>

      <div className="container page">
        <div className="profile">
          <aside className="book-card" aria-labelledby="book-card-title">
            <h2 id="book-card-title" className="visually-hidden">
              {t("chooseJobsTime")}
            </h2>
            {cost !== null && (
              <p className="book-price">
                <strong>{money(cost)}</strong>
                {urgent && <span className="muted">{t("urgentFee")}</span>}
              </p>
            )}
            {jobs.length > 0 && (
              <p className="book-jobs muted">
                {pl("tasks", jobs.length)} · {duration(visitMinutes(jobs))}
              </p>
            )}
            <p className={`pro-next${sameDay ? " today" : ""}`}>
              {sameDay ? <Zap size={15} aria-hidden="true" /> : <Clock size={15} aria-hidden="true" />}
              {sameDay ? t("availableToday") : t("nextAvailable", { d: next(p) })}
            </p>
            <Link className="button wide" to={primary}>
              {urgent ? (
                <>
                  <Zap size={16} aria-hidden="true" />
                  {t("bookToday")}
                </>
              ) : (
                t("chooseJobsTime")
              )}
              <Forward size={18} />
            </Link>
            {sameDay && (
              <Link className="button ghost wide" to={urgent ? visitHref() : visitHref(true)}>
                {urgent ? (
                  t("chooseJobsTime")
                ) : (
                  <>
                    <Zap size={16} aria-hidden="true" />
                    {t("bookToday")}
                  </>
                )}
              </Link>
            )}
          </aside>

          <div className="profile-main">
            <ul className="stats">
              <li>
                <Briefcase size={18} aria-hidden="true" />
                {pl("years", p.years)}
              </li>
              <li>
                <ShieldCheck size={18} aria-hidden="true" />
                {pl("jobs", p.jobsDone)}
              </li>
              <li>
                <MessageCircle size={18} aria-hidden="true" />
                {t("replies", { time: pl("minutes", p.responseMins) })}
              </li>
              <li>
                <Languages size={18} aria-hidden="true" />
                {t("speaks")} {p.languages.map((l) => langName[l]).join(lang === "ar" ? "، " : ", ")}
              </li>
            </ul>

            <section className="block" aria-labelledby="about">
              <h2 id="about" className="block-title">
                {t("about")}
              </h2>
              <p className="bio">{tr(p.bio)}</p>
            </section>

            <section className="block" aria-labelledby="prices">
              <h2 id="prices" className="block-title">
                {t("servicesPrices")}
              </h2>
              {services.map((s) => (
                <div key={s} className={`price-group svc-${s}`}>
                  {services.length > 1 && (
                    <h3 className="price-group-title">
                      <span className="chip-dot" aria-hidden="true" />
                      {tr(category(s)!.name)}
                    </h3>
                  )}
                  <PriceList p={p} slug={s} chosen={jobs} />
                </div>
              ))}
              <p className="hint price-rule">{t("priceRule")}</p>
            </section>

            <section className="block" aria-labelledby="reviews">
              <h2 id="reviews" className="block-title">
                {t("whatPeopleSay")}
              </h2>
              <div className="review-summary">
                <span className="big-rating">{rating.toFixed(1)}</span>
                <span>
                  <Stars n={rating} />
                  <span className="muted">{pl("reviews", reviewCount)}</span>
                </span>
              </div>
              <ul className="reviews">
                {mine.map((v) => (
                  <li key={v.id} className="mine">
                    <p className="review-head">
                      <b>{t("yourReview")}</b>
                      <span className="muted">{formatMonthYear(v.rating!.date, lang)}</span>
                      <span className="mini-stars">
                        <span aria-hidden="true">
                          {"★".repeat(v.rating!.stars)}
                          <span className="faint">{"★".repeat(5 - v.rating!.stars)}</span>
                        </span>
                        <span className="visually-hidden">{t("starsLabel", { n: v.rating!.stars })}</span>
                      </span>
                    </p>
                    {v.rating!.comment && <p>{v.rating!.comment}</p>}
                  </li>
                ))}
                {p.reviews.map((r, i) => (
                  <li key={i}>
                    <p className="review-head">
                      <b>{tr(r.author)}</b>
                      <span className="muted">{formatMonthYear(r.date, lang)}</span>
                      <span className="mini-stars">
                        <span aria-hidden="true">
                          {"★".repeat(r.rating)}
                          <span className="faint">{"★".repeat(5 - r.rating)}</span>
                        </span>
                        <span className="visually-hidden">{t("ratingOutOf", { r: r.rating })}</span>
                      </span>
                    </p>
                    <p>{tr(r.text)}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="block" aria-labelledby="policies">
              <h2 id="policies" className="block-title">
                {t("policies")}
              </h2>
              <ul className="policies">
                <li>
                  <CircleDollarSign size={18} aria-hidden="true" />
                  {t("policyPrice")}
                </li>
                <li>
                  <Wallet size={18} aria-hidden="true" />
                  {t("policyPay")}
                </li>
                <li>
                  <Undo2 size={18} aria-hidden="true" />
                  {t("policyCancel")}
                </li>
                <li>
                  <ShieldCheck size={18} aria-hidden="true" />
                  {t("policyGuarantee")}
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>

      <div className="action-bar mobile-only">
        <p>
          {cost !== null ? <strong>{money(cost)}</strong> : <span className="muted">{tr(p.name)}</span>}
        </p>
        <Link className="button" to={primary}>
          {urgent ? t("bookToday") : t("chooseJobsTime")}
          <Forward size={18} />
        </Link>
      </div>
    </>
  );
}
