import { forwardRef, useEffect, useId, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, Check, CircleAlert, Star, X } from "lucide-react";
import type { CategorySlug, Provider } from "../content";
import { initials } from "../content";
import { useApp } from "../hooks/context";
import { EmptyArt, type EmptyKind } from "./art";
import { MarkGlyphDef } from "./brand";

/** Arrow that points "forward" in both reading directions. */
export function Forward({ size = 18 }: { size?: number }) {
  return <ArrowRight className="forward" size={size} aria-hidden="true" />;
}

export function Avatar({ p, size = 48 }: { p: Provider; size?: number }) {
  const { lang } = useApp();
  const letters = lang === "ar" ? p.name.ar.replace(/^(ال)/, "")[0] : initials(p.name.en);
  return (
    <span className={`avatar svc-${p.category}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }} aria-hidden="true">
      {letters}
    </span>
  );
}

export function Rating({ p, compact = false }: { p: Provider; compact?: boolean }) {
  const { t, pl, stats } = useApp();
  const { rating, reviewCount } = stats(p);
  return (
    <span className="rating">
      <Star className="star" size={15} fill="currentColor" aria-hidden="true" />
      <b aria-hidden="true">{rating.toFixed(1)}</b>
      <span className="muted" aria-hidden="true">
        {compact ? `(${reviewCount})` : `· ${pl("reviews", reviewCount)}`}
      </span>
      <span className="visually-hidden">{`${t("ratingOutOf", { r: rating.toFixed(1) })}, ${pl("reviews", reviewCount)}`}</span>
    </span>
  );
}

export function Verified() {
  const { t } = useApp();
  return (
    <span className="verified" title={t("verifiedBody")}>
      <BadgeCheck size={16} aria-hidden="true" />
      <span>{t("verified")}</span>
    </span>
  );
}

export function TextField({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  const { t } = useApp();
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="optional"> ({t("optional")})</span>}
      </label>
      {children}
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          <CircleAlert size={16} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
export const describedBy = (id: string, hint?: boolean, error?: boolean) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p className="field-error" id={id}>
      <CircleAlert size={16} aria-hidden="true" />
      {children}
    </p>
  );
}

export function Empty({
  art,
  title,
  body,
  children,
  as: Heading = "h2",
}: {
  art: EmptyKind;
  title: string;
  body?: string;
  children?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="empty">
      <EmptyArt kind={art} />
      <Heading>{title}</Heading>
      {body && <p>{body}</p>}
      {children && <div className="empty-actions">{children}</div>}
    </div>
  );
}

export function NotFound() {
  const { t } = useApp();
  return (
    <PageBand
      title={t("notFoundTitle")}
      lead={t("notFoundBody")}
      art={
        <div className="band-art-frame">
          <EmptyArt kind="door" />
        </div>
      }
    >
      <div className="empty-actions start">
        <Link className="button" to="/services">
          {t("findService")}
        </Link>
        <Link className="button ghost" to="/">
          {t("backHome")}
        </Link>
      </div>
    </PageBand>
  );
}

/** A tinted band that opens a page: title, short lead, and an illustration on the far side. */
export const PageBand = forwardRef<
  HTMLElement,
  {
    title: ReactNode;
    lead?: ReactNode;
    art?: ReactNode;
    svc?: CategorySlug;
    children?: ReactNode;
    before?: ReactNode;
    className?: string;
    style?: React.CSSProperties;
  }
>(function PageBand({ title, lead, art, svc, children, before, className = "", style }, ref) {
  return (
    <section ref={ref} className={`band${svc ? ` svc-${svc} band-svc` : ""} ${className}`} style={style}>
      <BandPattern />
      <div className="container band-grid">
        <div className="band-text">
          {before}
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {children}
        </div>
        {art && (
          <div className="band-art" aria-hidden="true">
            {art}
          </div>
        )}
      </div>
    </section>
  );
});

/** A quiet scatter of the brand mark behind every band: one family across all pages (Gestalt similarity). */
function BandPattern() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="band-pattern" aria-hidden="true" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 400 200">
      <defs>
        <MarkGlyphDef id={id} />
      </defs>
      {[
        [322, 50, 0.9, 0.5],
        [376, 148, 1.3, 0.62],
        [262, 160, 0.55, 0.3],
        [394, 28, 0.5, 0.28],
        [214, 76, 0.4, 0.2],
      ].map(([x, y, k, o], i) => (
        <use key={i} href={`#glyph-${id}`} transform={`translate(${x} ${y}) scale(${k}) translate(-24 -24)`} opacity={o} />
      ))}
    </svg>
  );
}

export function Breadcrumbs({ items }: { items: { to?: string; label: string }[] }) {
  const { t } = useApp();
  return (
    <nav className="breadcrumbs" aria-label={t("breadcrumbs")}>
      <ol>
        {items.map((item, i) => (
          <li key={i}>{item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function Steps({ labels, current, links = [] }: { labels: string[]; current: number; links?: (string | undefined)[] }) {
  const { t } = useApp();
  return (
    <ol className="steps" aria-label={t("progress")} style={{ ["--progress" as string]: current / (labels.length - 1) }}>
      {labels.map((label, i) => (
        <li key={label} className={i < current ? "done" : i === current ? "current" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="step-dot">{i < current ? <Check size={14} aria-hidden="true" /> : i + 1}</span>
          {links[i] && i < current ? (
            <Link className="step-label" to={links[i]!}>
              {label}
            </Link>
          ) : (
            <span className="step-label">{label}</span>
          )}
        </li>
      ))}
    </ol>
  );
}

export function Modal({
  title,
  close,
  children,
  sheet = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useApp();
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => {
      dialog.close();
      previous?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={sheet ? "sheet" : undefined}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-body">
        <div className="dialog-heading">
          <h2 id="dialog-title">{title}</h2>
          <button className="icon-button" onClick={close} aria-label={t("close")}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Segmented<V extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string;
  legend: string;
  value: V;
  options: { value: V; label: ReactNode; disabled?: boolean }[];
  onChange: (v: V) => void;
}) {
  return (
    <fieldset className="segmented">
      <legend className="visually-hidden">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className={o.disabled ? "disabled" : undefined}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Five radio buttons drawn as stars: arrow keys move between them, like any radio group. */
export function StarInput({ value, onChange, name }: { value: number; onChange: (n: number) => void; name: string }) {
  const { t } = useApp();
  return (
    <div className="star-input" role="radiogroup" aria-label={t("yourRating")}>
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className={n <= value ? "on" : undefined}>
          <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} />
          <Star size={32} fill="currentColor" aria-hidden="true" />
          <span className="visually-hidden">{t("starsLabel", { n })}</span>
        </label>
      ))}
    </div>
  );
}
