import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useApp, useTitle } from "../hooks/context";
import { EmptyArt } from "../components/art";
import { Forward, PageBand } from "../components/ui";

const faqs = [
  ["q1", "a1"],
  ["q2", "a2"],
  ["q3", "a3"],
  ["q4", "a4"],
  ["q5", "a5"],
  ["q6", "a6"],
  ["q7", "a7"],
  ["q8", "a8"],
  ["q10", "a10"],
  ["q9", "a9"],
] as const;

export function Help() {
  const { t } = useApp();
  useTitle(t("helpTitle"));
  return (
    <>
      <PageBand title={t("helpTitle")} lead={t("helpBody")} art={<div className="band-art-frame"><EmptyArt kind="help" /></div>} />
      <div className="container page narrow">
        <div className="faq">
          {faqs.map(([q, a], i) => (
            <details key={q} open={i < 2}>
              <summary>
                <span>{t(q)}</span>
                <ChevronDown size={20} aria-hidden="true" />
              </summary>
              <div className="faq-body">
                <p>{t(a)}</p>
              </div>
            </details>
          ))}
        </div>
        <section className="help-cta">
          <div>
            <h2>{t("stillNeedHelp")}</h2>
            <p className="muted">{t("stillNeedHelpBody")}</p>
          </div>
          <Link className="button" to="/services">
            {t("findService")}
            <Forward size={18} />
          </Link>
        </section>
      </div>
    </>
  );
}
