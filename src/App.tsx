import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { CalendarCheck, CircleHelp, House, LayoutGrid, Monitor, Moon, ShoppingBag, Sun } from "lucide-react";
import { format, plural, ui, type Key, type PluralKey } from "./i18n";
import { type CategorySlug, type Provider, type Text } from "./content";
import { allVisits, formatDuration, keys, read, save, type Contact, type DraftVisit, type Lang, type Order, type Theme } from "./data";
import { Context, type AppState } from "./hooks/context";
import { matchesFilter } from "./utils/bookings";
import { emptyLocation } from "./utils/location";
import { sampleOrder } from "./utils/sample";
import { Logo } from "./components/brand";
import { Dock } from "./components/pros";
import { visitTimeOk } from "./pages/Order";
import { NotFound, Segmented } from "./components/ui";
import { Home } from "./pages/Home";
import { Services } from "./pages/Services";
import { Service } from "./pages/Service";
import { Profile } from "./pages/Profile";
import { VisitSetup } from "./pages/Visit";
import { Order as OrderPage } from "./pages/Order";
import { Bookings, Confirmation, VisitDetails } from "./pages/Bookings";
import { Help } from "./pages/Help";

// Checkout carries the map library, so it loads only when someone reaches it.
const Checkout = lazy(() => import("./pages/Checkout"));

function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof matchMedia === "function" && matchMedia(query).matches);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

function initialOrders() {
  const stored = read<Order[]>(keys.orders, []);
  if (read<boolean>(keys.seeded, false)) return stored;
  const seeded = [...stored, sampleOrder()];
  if (save(keys.orders, seeded)) save(keys.seeded, true);
  return seeded;
}
function initialContact(): Contact {
  const c = read<Partial<Contact>>(keys.contact, {});
  return { name: c.name ?? "", phone: c.phone ?? "", location: { ...emptyLocation(), ...(c.location ?? {}) } };
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (read<string>(keys.lang, "en") === "ar" ? "ar" : "en"));
  const systemDark = useMedia("(prefers-color-scheme: dark)");
  const reducedMotion = useMedia("(prefers-reduced-motion: reduce)");
  const [chosenTheme, setChosenTheme] = useState<Theme | null>(() => {
    const v = read<string | null>(keys.theme, null);
    return v === "dark" || v === "light" ? v : null;
  });
  const theme: Theme = chosenTheme ?? (systemDark ? "dark" : "light");
  const [picks, setPicks] = useState<CategorySlug[]>(() => read<CategorySlug[]>(keys.picks, [], "session"));
  // The logo draws itself on the first page of a visit only.
  const [logoIntro] = useState(() => !read(keys.intro, false, "session"));
  useEffect(() => void save(keys.intro, true, "session"), []);
  const [queue, setQueueState] = useState<CategorySlug[]>(() => read<CategorySlug[]>(keys.queue, [], "session"));
  const [cart, setCartState] = useState<DraftVisit[]>(() => read<DraftVisit[]>(keys.cart, []));
  const [contact, setContactState] = useState<Contact>(initialContact);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [notice, setNotice] = useState<{ text: string; n: number; undo?: () => void } | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    save(keys.lang, lang);
  }, [lang]);
  useEffect(() => {
    const root = document.documentElement;
    if (chosenTheme) root.dataset.theme = chosenTheme;
    else delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#101a22" : "#f6f0e6");
  }, [chosenTheme, theme]);
  useEffect(() => void save(keys.picks, picks, "session"), [picks]);
  useEffect(() => void save(keys.queue, queue, "session"), [queue]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [location.pathname]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.undo ? 6500 : 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  // The header slims down once the page moves, giving the content more room (and showing it can scroll).
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const t = useCallback((k: Key, vars?: Record<string, string | number>) => format(ui[k][lang], vars), [lang]);
  const tr = useCallback((text: Text) => text[lang], [lang]);
  const pl = useCallback((k: PluralKey, n: number) => plural(k, n, lang), [lang]);
  const money = useCallback((n: number) => `${n} ${ui.currency[lang]}`, [lang]);
  const duration = useCallback((m: readonly [number, number]) => formatDuration(m, lang), [lang]);
  // The customer's own ratings count toward each professional's average (feedback they can see).
  const stats = useMemo(() => {
    const mine = new Map<number, number[]>();
    for (const v of allVisits(orders)) if (v.rating) mine.set(v.provider, [...(mine.get(v.provider) ?? []), v.rating.stars]);
    return (p: Provider) => {
      const extra = mine.get(p.id) ?? [];
      const reviewCount = p.reviewCount + extra.length;
      const rating = (p.rating * p.reviewCount + extra.reduce((a, b) => a + b, 0)) / reviewCount;
      return { rating: Math.round(rating * 10) / 10, reviewCount };
    };
  }, [orders]);
  const notify = useCallback((text: string, undo?: () => void) => setNotice((n) => ({ text, undo, n: (n?.n ?? 0) + 1 })), []);

  const setThemeChoice = useCallback(
    (choice: Theme | "auto") => {
      const apply = () => {
        setChosenTheme(choice === "auto" ? null : choice);
        save(keys.theme, choice === "auto" ? null : choice);
      };
      // A short cross-fade keeps the switch from feeling like a flash (continuity).
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (!reducedMotion && typeof doc.startViewTransition === "function") doc.startViewTransition(() => flushSync(apply));
      else apply();
    },
    [reducedMotion],
  );
  const toggleTheme = useCallback(() => setThemeChoice(theme === "dark" ? "light" : "dark"), [theme, setThemeChoice]);

  const value: AppState = useMemo(() => {
    const setCart = (items: DraftVisit[]) => {
      if (!save(keys.cart, items)) return false;
      setCartState(items);
      return true;
    };
    return {
      lang,
      setLang,
      theme,
      themeChoice: chosenTheme ?? "auto",
      setThemeChoice,
      toggleTheme,
      t,
      tr,
      pl,
      money,
      stats,
      duration,
      picks,
      togglePick: (slug) => setPicks((list) => (list.includes(slug) ? list.filter((x) => x !== slug) : [...list, slug])),
      clearPicks: () => setPicks([]),
      queue,
      setQueue: setQueueState,
      cart,
      putInCart: (v) => setCart(cart.some((x) => x.key === v.key) ? cart.map((x) => (x.key === v.key ? v : x)) : [...cart, v]),
      removeFromCart: (key) => {
        const rest = cart.filter((x) => x.key !== key);
        setCart(rest);
        // An emptied order also ends the "Service 1 of 2" walk-through.
        if (!rest.length) setQueueState([]);
      },
      setCart,
      contact,
      setContact: (c) => {
        save(keys.contact, c);
        setContactState(c);
      },
      orders,
      saveOrders: (o) => {
        if (!save(keys.orders, o)) return false;
        setOrders(o);
        return true;
      },
      notify,
      reducedMotion,
    };
  }, [lang, theme, chosenTheme, setThemeChoice, toggleTheme, t, tr, pl, money, stats, duration, picks, queue, cart, contact, orders, notify, reducedMotion]);

  const upcoming = allVisits(orders).filter((v) => matchesFilter(v, "upcoming")).length;
  const stale = cart.filter((v) => !visitTimeOk(v)).length;
  const orderLabel = [t("order"), cart.length ? pl("visits", cart.length) : "", stale ? pl("needTime", stale) : ""].filter(Boolean).join(", ");
  const nav = [
    { to: "/services", label: t("navServices"), icon: LayoutGrid },
    { to: "/bookings", label: t("navBookings"), icon: CalendarCheck, badge: upcoming },
    { to: "/help", label: t("navHelp"), icon: CircleHelp },
  ];

  return (
    <Context.Provider value={value}>
      <a className="skip" href="#main">
        {t("skip")}
      </a>
      <header className="site-header" data-scrolled={scrolled || undefined}>
        <div className="container header-row">
          <Link to="/" className="home-link" aria-label={`${t("brand")} – ${t("navHome")}`}>
            <Logo intro={logoIntro} />
          </Link>
          <nav className="top-nav" aria-label={t("mainNav")}>
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to}>
                {item.label}
                {!!item.badge && (
                  <span className="nav-badge">
                    <span aria-hidden="true">{item.badge}</span>
                    <span className="visually-hidden">{`, ${plural("upcoming", item.badge, lang)}`}</span>
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="header-tools">
            <NavLink to="/order" className="order-link" aria-label={orderLabel}>
              <ShoppingBag size={20} aria-hidden="true" />
              <span className="order-label" aria-hidden="true">
                {t("order")}
              </span>
              {cart.length > 0 && (
                <span key={cart.length} className={`order-count${stale ? " warn" : ""}`} aria-hidden="true">
                  {cart.length}
                </span>
              )}
            </NavLink>
            <button type="button" className="icon-button theme-toggle" aria-label={theme === "dark" ? t("themeToLight") : t("themeToDark")} onClick={toggleTheme}>
              {theme === "dark" ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="lang-toggle"
              lang={lang === "en" ? "ar" : "en"}
              aria-label={t("switchLangLabel")}
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
            >
              {t("switchLang")}
            </button>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <div key={location.pathname} className="page-in">
          <Suspense fallback={<div className="container page" aria-busy="true" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:slug" element={<Service />} />
              <Route path="/pros/:id" element={<Profile />} />
              <Route path="/visit/:id" element={<VisitSetup />} />
              <Route path="/order" element={<OrderPage />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/confirmation/:id" element={<Confirmation />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/bookings/:id" element={<VisitDetails />} />
              <Route path="/help" element={<Help />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-row">
          <div className="footer-brand">
            <Logo size={28} />
            <p className="muted">{t("tagline")}</p>
          </div>
          <nav aria-label={t("footerNav")}>
            {nav.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
            <Link to="/order">{t("order")}</Link>
          </nav>
        </div>
        <div className="container footer-tools">
          <Segmented<Theme | "auto">
            name="appearance"
            legend={t("appearance")}
            value={chosenTheme ?? "auto"}
            onChange={setThemeChoice}
            options={[
              { value: "light", label: (<><Sun size={16} aria-hidden="true" />{t("themeLight")}</>) },
              { value: "dark", label: (<><Moon size={16} aria-hidden="true" />{t("themeDark")}</>) },
              { value: "auto", label: (<><Monitor size={16} aria-hidden="true" />{t("themeAuto")}</>) },
            ]}
          />
          <span className="footer-tools-label" aria-hidden="true">
            {t("appearance")}
          </span>
        </div>
        <div className="container footer-note">
          <p>{t("footerNote")}</p>
          <p>© 2026 {t("brand")}</p>
        </div>
      </footer>

      <nav className="tab-bar" aria-label={t("mainNav")}>
        {[
          { to: "/", label: t("navHome"), icon: House },
          nav[0],
          { to: "/order", label: t("navOrder"), icon: ShoppingBag, count: cart.length, warn: stale > 0, aria: orderLabel },
          nav[1],
          nav[2],
        ].map(({ to, label, icon: Icon, ...rest }) => (
          <NavLink key={to} to={to} end={to === "/"} aria-label={"aria" in rest ? rest.aria : undefined}>
            <span className="tab-icon">
              <Icon size={22} aria-hidden="true" />
              {"badge" in rest && !!rest.badge && <span className="tab-badge" aria-hidden="true" />}
              {"count" in rest && !!rest.count && (
                <span key={rest.count} className={`tab-count${rest.warn ? " warn" : ""}`} aria-hidden="true">
                  {rest.count}
                </span>
              )}
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <Dock />
      <div className="toast-region" role="status" aria-live="polite">
        {notice && (
          <div key={notice.n} className="toast">
            <span>{notice.text}</span>
            {notice.undo && (
              <button
                type="button"
                className="toast-undo"
                onClick={() => {
                  notice.undo!();
                  setNotice(null);
                }}
              >
                {t("undo")}
              </button>
            )}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}
