import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Plus, Search } from "lucide-react";
import { category, type CategorySlug } from "../content";
import { useApp } from "../hooks/context";
import { CategoryArt } from "./art";
import { Forward } from "./ui";

export function SearchForm({ initial = "" }: { initial?: string }) {
  const { t } = useApp();
  const [q, setQ] = useState(initial);
  const navigate = useNavigate();
  useEffect(() => setQ(initial), [initial]);
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        navigate(q.trim() ? `/services?q=${encodeURIComponent(q.trim())}` : "/services");
      }}
    >
      <label htmlFor="search-input" className="visually-hidden">
        {t("searchLabel")}
      </label>
      <Search className="search-icon" size={20} aria-hidden="true" />
      <input id="search-input" type="search" value={q} enterKeyHint="search" placeholder={t("searchPlaceholder")} onInput={(e) => setQ(e.currentTarget.value)} />
      <button className="button" type="submit">
        {t("searchButton")}
      </button>
    </form>
  );
}

/**
 * A service tile with two targets: the whole card opens the service, and the round button ticks it
 * so several services can be booked together. Ticked cards take on their service colour.
 */
export function CategoryCard({ slug, index, urgent }: { slug: CategorySlug; index: number; urgent?: boolean }) {
  const { t, tr, picks, togglePick } = useApp();
  const c = category(slug)!;
  const picked = picks.includes(slug);
  return (
    <div className={`cat-card svc-${slug}${picked ? " picked" : ""}`} style={{ ["--i" as string]: index }}>
      <span className="card-art">
        <CategoryArt slug={slug} />
      </span>
      <span className="cat-body">
        <span>
          <Link className="cat-name stretched" to={`/services/${slug}${urgent ? "?urgent=1" : ""}`}>
            {tr(c.name)}
          </Link>
          <span className="cat-short">{tr(c.short)}</span>
        </span>
        <Forward size={18} />
      </span>
      {!urgent && (
        <button type="button" className="pick" aria-pressed={picked} onClick={() => togglePick(slug)}>
          {picked ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          {picked ? t("selected") : t("select")}
          <span className="visually-hidden"> {tr(c.name)}</span>
        </button>
      )}
    </div>
  );
}
