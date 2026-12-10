import { useEffect, useRef, useState, type RefObject } from "react";
import { Link } from "react-router-dom";
import { Check, CircleDollarSign, Moon, ShieldCheck, Star, Sun, Sunset, Undo2, Zap } from "lucide-react";
import { categories, category, providers, type CategorySlug, visitPrice } from "../content";
import { formatTime, keys, read, sameDayOpen, save, type Theme } from "../data";
import { useApp, useTitle } from "../hooks/context";
import { useReveal } from "../hooks/scroll";
import { BrandPattern } from "../components/brand";
import { HeroScene } from "../components/art";
import { CategoryCard, SearchForm } from "../components/services";
import { Forward } from "../components/ui";

/**
 * The hero room follows the theme: daylight in the light theme, lamp-lit night in the dark theme
 * (the room is the theme, made visible). Scrolling past it moves the scene on: in the light theme day
 * turns to sunset and the lamp comes on; in the dark theme night deepens and the stars come out.
 */
function useNight(ref: RefObject<HTMLElement | null>, theme: Theme, reduced: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const [from, to] = theme === "dark" ? [0.82, 0.98] : [0, 0.62];
    const apply = () => {
      const r = el.getBoundingClientRect();
      const p = reduced ? 0 : Math.min(1, Math.max(0, -r.top / (r.height * 0.75)));
      el.style.setProperty("--night", (from + (to - from) * p).toFixed(3));
      el.style.setProperty("--p", p.toFixed(3));
    };
    apply();
    if (reduced) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(apply);
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [theme, reduced]);
}

function Greeting() {
  const { t } = useApp();
  const h = new Date().getHours();
  const [Icon, key] = h < 12 && h >= 5 ? [Sun, "morning" as const] : h < 17 && h >= 12 ? [Sunset, "afternoon" as const] : [Moon, "evening" as const];
  return (
    <p className="greeting">
      <Icon size={16} aria-hidden="true" />
      {t(key)}
    </p>
  );
}

/** What the phone shows for each step of "How booking works". Decorative: the steps carry the meaning. */
function PhoneScreen({ step }: { step: number }) {
  const { t, tr, pl, lang, money, stats } = useApp();
  const name = (slug: CategorySlug) => tr(category(slug)!.name);
  const [yasser, mahmoud] = [providers[3], providers[4]];
  const time = (h: number) => formatTime(`${String(h).padStart(2, "0")}:00`, lang);
  return (
    <div className="screens" data-step={step}>
      <div className={`screen${step === 0 ? " on" : ""}`}>
        <p className="s-title">{t("servicesTitle")}</p>
        <div className="s-tiles">
          {(["plumbing", "electrical", "ac", "painting"] as CategorySlug[]).map((s, i) => (
            <div key={s} className={`s-tile svc-${s}${i < 2 ? " on" : ""}`}>
              <span className="s-tick">{i < 2 && <Check size={10} />}</span>
              <span>{name(s)}</span>
            </div>
          ))}
        </div>
        <div className="s-bar">
          <span>{pl("picked", 2)}</span>
          <span className="s-btn">{t("continue")}</span>
        </div>
      </div>
      <div className={`screen${step === 1 ? " on" : ""}`}>
        <p className="s-title">{name("plumbing")}</p>
        {[yasser, mahmoud].map((p, i) => (
          <div key={p.id} className={`s-pro${i === 0 ? " on" : ""}`}>
            <span className={`s-avatar svc-plumbing`} />
            <span className="s-lines">
              <b>{tr(p.name)}</b>
              <span>
                <Star size={10} fill="currentColor" /> {stats(p).rating.toFixed(1)}
              </span>
            </span>
          </div>
        ))}
        <div className="s-times">
          {[9, 11, 13].map((h, i) => (
            <span key={h} className={i === 1 ? "on" : ""}>
              {time(h)}
            </span>
          ))}
        </div>
      </div>
      <div className={`screen${step === 2 ? " on" : ""}`}>
        <p className="s-title">{t("orderTitle")}</p>
        {(["plumbing", "electrical"] as CategorySlug[]).map((s) => (
          <div key={s} className={`s-visit svc-${s}`}>
            <span className="s-swatch" />
            <span className="s-lines">
              <b>{tr(category(s)!.jobs[1].name)}</b>
              <span>{time(11)}</span>
            </span>
          </div>
        ))}
        <div className="s-total">
          <span>{t("estimatedTotal")}</span>
          <b>{money(visitPrice([category("plumbing")!.jobs[1].id]) + visitPrice([category("electrical")!.jobs[1].id]))}</b>
        </div>
        <span className="s-btn wide">{t("confirmOrder")}</span>
      </div>
      <div className={`screen${step === 3 ? " on" : ""}`}>
        <p className="s-title">{tr(category("plumbing")!.jobs[1].name)}</p>
        <ol className="s-timeline">
          {(["Requested", "Confirmed", "OnTheWay", "Completed"] as const).map((k, i) => (
            <li key={k} className={i < 3 ? "done" : ""}>
              <span />
              {t(k)}
            </li>
          ))}
        </ol>
        <p className="s-rate">{t("rateNow", { name: tr(yasser.name) })}</p>
        <div className="s-stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} size={18} fill="currentColor" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Scroll-told steps: the phone beside them changes as each step reaches the middle of the screen. */
function HowItWorks() {
  const { t } = useApp();
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const items = list.current?.querySelectorAll<HTMLElement>("[data-step]");
    if (!items || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const steps = [
    ["how1", "how1Body"],
    ["how2", "how2Body"],
    ["how3", "how3Body"],
    ["how4", "how4Body"],
  ] as const;
  return (
    <section className="section how-section" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="section-title">
          {t("howTitle")}
        </h2>
        <div className="how-grid">
          <div className="how-phone" aria-hidden="true">
            <div className="phone">
              <PhoneScreen step={active} />
            </div>
          </div>
          <ol className="how-steps" ref={list}>
            {steps.map(([title, body], i) => (
              <li key={title} data-step={i} className={i === active ? "active" : undefined}>
                <span className="how-num" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3>{t(title)}</h3>
                  <p>{t(body)}</p>
                </div>
                <div className="phone mini" aria-hidden="true">
                  <PhoneScreen step={i} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  const { t, tr, theme, reducedMotion } = useApp();
  useTitle(undefined);
  const [playHero] = useState(() => !read(keys.hero, false, "session"));
  useEffect(() => {
    save(keys.hero, true, "session");
  }, []);
  const hero = useRef<HTMLElement>(null);
  useNight(hero, theme, reducedMotion);
  const services = useReveal<HTMLElement>();
  const popular = [
    ["ac", "a-cool"],
    ["plumbing", "p-leak"],
    ["cleaning", "cl-home"],
    ["handyman", "m-tv"],
  ] as const;
  return (
    <>
      <section className={`hero${playHero ? " play" : ""}`} ref={hero}>
        <div className="container hero-grid">
          <div className="hero-text">
            <Greeting />
            <h1>
              <span>{t("heroTitle1")}</span> <span>{t("heroTitle2")}</span>
            </h1>
            <p className="lead">{t("heroBody")}</p>
            <SearchForm />
            <div className="popular">
              <span className="muted">{t("popular")}</span>
              <ul>
                {popular.map(([slug, jobId]) => (
                  <li key={jobId}>
                    <Link className={`chip svc-${slug}`} to={`/services/${slug}?jobs=${jobId}`}>
                      <span className="chip-dot" aria-hidden="true" />
                      {tr(category(slug)!.jobs.find((j) => j.id === jobId)!.name)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="hero-visual">
            <HeroScene label={t("heroArt")} />
          </div>
        </div>
      </section>

      <section className="section services-section" ref={services} aria-labelledby="services-title">
        <div className="container">
          <div className="section-head with-pattern">
            <div>
              <h2 id="services-title" className="section-title">
                {t("servicesTitle")}
              </h2>
              <p className="lead">{t("servicesBody")}</p>
            </div>
            <BrandPattern />
          </div>
          <div className="cat-grid">
            {categories.map((c, i) => (
              <CategoryCard key={c.slug} slug={c.slug} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          {sameDayOpen() ? (
            <div className="urgent-band">
              <span className="urgent-icon" aria-hidden="true">
                <Zap size={26} />
              </span>
              <div>
                <h2>{t("urgentTitle")}</h2>
                <p>{t("urgentBody")}</p>
              </div>
              <Link className="button light" to="/services?urgent=1">
                {t("urgentCta")}
                <Forward size={18} />
              </Link>
            </div>
          ) : (
            <div className="urgent-band closed">
              <span className="urgent-icon" aria-hidden="true">
                <Moon size={26} />
              </span>
              <div>
                <h2>{t("sameDayClosedTitle")}</h2>
                <p>{t("sameDayClosedBody")}</p>
              </div>
              <Link className="button light" to="/services">
                {t("sameDayClosedCta")}
                <Forward size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <HowItWorks />

      <section className="section trust-section" aria-labelledby="trust-title">
        <div className="container">
          <h2 id="trust-title" className="section-title">
            {t("trustTitle")}
          </h2>
          <ul className="trust">
            {(
              [
                ["trust1", "trust1Body", ShieldCheck],
                ["trust2", "trust2Body", CircleDollarSign],
                ["trust3", "trust3Body", Undo2],
              ] as const
            ).map(([title, body, Icon]) => (
              <li key={title}>
                <span className="trust-icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
