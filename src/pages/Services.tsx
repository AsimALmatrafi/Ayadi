import { Link, useSearchParams } from "react-router-dom";
import { Zap } from "lucide-react";
import { categories, category, type CategorySlug, type Job } from "../content";
import { sameDayOpen } from "../data";
import { useApp, useTitle } from "../hooks/context";
import { searchCategories, searchJobs, searchProviders } from "../utils/search";
import { CategoryArt, UrgentArt } from "../components/art";
import { CategoryCard, SearchForm } from "../components/services";
import { ProCard } from "../components/pros";
import { Empty, Forward, PageBand } from "../components/ui";

/** Four services side by side: the band shows the range at a glance before any reading. */
function Mosaic() {
  return (
    <div className="band-mosaic">
      {(["plumbing", "electrical", "ac", "painting"] as const).map((s) => (
        <span key={s} className={`mosaic-tile svc-${s}`}>
          <CategoryArt slug={s} />
        </span>
      ))}
    </div>
  );
}

/**
 * A job that matches the search. It opens its service with the job already ticked, so the next step is
 * choosing a professional (one decision fewer than opening the service and finding the job again).
 */
function JobResult({ slug, job }: { slug: CategorySlug; job: Job }) {
  const { t, tr, money, duration } = useApp();
  return (
    <Link className={`job-result svc-${slug}`} to={`/services/${slug}?jobs=${job.id}`}>
      <span className="job-result-art" aria-hidden="true">
        <CategoryArt slug={slug} />
      </span>
      <span className="job-result-main">
        <b>{tr(job.name)}</b>
        <span className="muted">
          {tr(category(slug)!.name)} · {money(job.price)} · {duration(job.mins)}
        </span>
      </span>
      <Forward size={18} />
    </Link>
  );
}

export function Services() {
  const { t, tr } = useApp();
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") || "").trim();
  // Same-day mode after hours says so, and the cards lead to normal booking for tomorrow.
  const closed = !sameDayOpen();
  const urgent = params.get("urgent") === "1";
  useTitle(urgent ? t("urgentModeTitle") : q ? t("resultsFor", { q }) : t("servicesIndexTitle"));
  const cats = q ? searchCategories(q) : categories;
  const pros = q ? searchProviders(q) : [];
  const jobs = q ? searchJobs(q) : [];
  const nothing = q && !cats.length && !pros.length && !jobs.length;
  return (
    <>
      {urgent ? (
        <PageBand
          className="band-urgent"
          before={
            <p className="kicker">
              <Zap size={16} aria-hidden="true" />
              {t("urgentModeTitle")}
            </p>
          }
          title={closed ? t("sameDayClosedTitle") : t("urgentTitle")}
          lead={closed ? t("sameDayClosedBody") : t("urgentModeBody")}
          art={<div className="band-art-frame"><UrgentArt /></div>}
        />
      ) : (
        <PageBand title={q ? t("resultsFor", { q }) : t("servicesIndexTitle")} lead={q ? undefined : t("servicesIndexBody")} art={<Mosaic />}>
          <SearchForm initial={q} />
        </PageBand>
      )}

      <div className="container page">
        {nothing ? (
          <Empty art="search" title={t("noResultsTitle", { q })} body={t("noResultsBody")}>
            <ul className="chips">
              {categories.slice(0, 4).map((c) => (
                <li key={c.slug}>
                  <Link className={`chip svc-${c.slug}`} to={`/services/${c.slug}`}>
                    <span className="chip-dot" aria-hidden="true" />
                    {tr(c.name)}
                  </Link>
                </li>
              ))}
            </ul>
            <button type="button" className="text-button" onClick={() => setParams({})}>
              {t("clearSearch")}
            </button>
          </Empty>
        ) : (
          <>
            {jobs.length > 0 && (
              <>
                <h2 className="group-title first">{t("matchingJobs")}</h2>
                <ul className="job-results">
                  {jobs.map(({ slug, job }) => (
                    <li key={job.id}>
                      <JobResult slug={slug} job={job} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {q && cats.length > 0 && <h2 className={`group-title${jobs.length ? "" : " first"}`}>{t("matchingServices")}</h2>}
            <div className="cat-grid play">
              {cats.map((c, i) => (
                <CategoryCard key={c.slug} slug={c.slug} index={i} urgent={urgent && !closed} />
              ))}
            </div>
            {pros.length > 0 && (
              <>
                <h2 className="group-title">{t("matchingPros")}</h2>
                <div className="pro-list">
                  {pros.map((p) => (
                    <ProCard key={p.id} p={p} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
