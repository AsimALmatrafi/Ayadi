import { useMemo, useRef, useState } from "react";
import { CalendarDays, Camera, Check, ImagePlus, Link2, X, Zap } from "lucide-react";
import { category, URGENT_FEE, visitMinutes, visitPrice, type CategorySlug, type Job, type Provider } from "../content";
import { addDays, availableToday, dayNumber, formatTime, nextAvailable, plusHours, slotsFor, today, weekday } from "../data";
import { useApp } from "../hooks/context";
import { FieldError, Segmented } from "./ui";

/**
 * Several jobs can share one visit, so jobs are checkboxes: their shape says "pick any".
 * An inspection is the exception: it means "I don't know what's wrong yet", so it stands apart,
 * under its own question, and choosing it clears the specific jobs of that service (and vice versa).
 * `value` may also hold jobs of the professional's other services; those are left untouched.
 */
export function JobChecklist({
  slug,
  value,
  onChange,
  error,
  legend,
  hint,
  legendHidden = false,
  errorId = "jobs-error",
  summary = true,
  urgent = false,
}: {
  slug: CategorySlug;
  value: string[];
  onChange: (jobs: string[]) => void;
  error?: string;
  legend: string;
  hint?: string;
  /** when a visible heading right above already says the same thing */
  legendHidden?: boolean;
  errorId?: string;
  summary?: boolean;
  /** same-day mode: the total includes the same-day fee */
  urgent?: boolean;
}) {
  const { t, tr, money, duration, pl } = useApp();
  const c = category(slug)!;
  const mine = (id: string) => c.jobs.some((j) => j.id === id);
  const inspection = c.jobs.find((j) => j.visit);
  const toggle = (j: Job) => {
    if (value.includes(j.id)) return onChange(value.filter((x) => x !== j.id));
    if (j.visit) return onChange([...value.filter((x) => !mine(x)), j.id]);
    onChange([...value.filter((x) => x !== inspection?.id), j.id]);
  };
  const option = (j: Job) => {
    return (
      <label key={j.id} className={`job-option${j.visit ? " inspection" : ""}`}>
        <input type="checkbox" name="jobs" value={j.id} checked={value.includes(j.id)} onChange={() => toggle(j)} />
        <span className="job-body">
          <span className="job-name">{tr(j.name)}</span>
          <span className="job-desc">{tr(j.desc)}</span>
          <span className="job-meta">
            <b>{money(j.price)}</b>
            <span aria-hidden="true">·</span>
            {duration(j.mins)}
          </span>
          {j.visit && <span className="job-note">{t("inspectionNote")}</span>}
        </span>
      </label>
    );
  };
  const chosen = value.filter(mine);
  const total = visitPrice(chosen, urgent);
  return (
    <fieldset className="choice-group" aria-describedby={error ? errorId : undefined}>
      <legend className={legendHidden ? "visually-hidden" : undefined}>{legend}</legend>
      {hint && <p className="hint">{hint}</p>}
      <div className="job-options">{c.jobs.filter((j) => !j.visit).map(option)}</div>
      {inspection && (
        <div className="not-sure">
          <p className="not-sure-title">
            <b>{t("notSure")}</b> <span className="muted">{t("notSureBody")}</span>
          </p>
          <div className="job-options single">{option(inspection)}</div>
        </div>
      )}
      {summary && chosen.length > 0 && (
        <p className="jobs-summary" aria-live="polite">
          <b>{pl("tasks", chosen.length)}</b>
          <span aria-hidden="true">·</span>
          {duration(visitMinutes(chosen))}
          <span aria-hidden="true">·</span>
          <b>{money(total)}</b>
          {urgent && <span className="muted">{t("urgentFee")}</span>}
        </p>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </fieldset>
  );
}

/** Schedule or same-day, then a day strip and the free times for that professional. */
export function WhenPicker({
  p,
  urgent,
  date,
  time,
  onChange,
  error,
  allowUrgent = true,
  matches = [],
}: {
  p: Provider;
  urgent: boolean;
  date: string;
  time: string;
  onChange: (patch: { urgent?: boolean; date?: string; time?: string }) => void;
  error?: string;
  allowUrgent?: boolean;
  /** times other visits in the order are booked for: one tap to match, or a note when this professional is busy then */
  matches?: { date: string; time: string; label: string; when: string; free: boolean }[];
}) {
  const { t, tr, lang, money } = useApp();
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(today(), i)), []);
  const slots = slotsFor(p, date, urgent);
  const sameDay = availableToday(p);
  return (
    <>
      {allowUrgent && (
        <fieldset className="choice-group">
          <legend>{t("when")}</legend>
          <Segmented<"standard" | "urgent">
            name="when"
            legend={t("when")}
            value={urgent ? "urgent" : "standard"}
            onChange={(v) =>
              onChange(v === "urgent" ? { urgent: true, date: today(), time: "" } : { urgent: false, date: nextAvailable(p)?.date ?? today(), time: "" })
            }
            options={[
              {
                value: "standard",
                label: (
                  <>
                    <CalendarDays size={18} aria-hidden="true" />
                    <span className="seg-text">
                      <b>{t("standard")}</b>
                      <small>{t("standardBody")}</small>
                    </span>
                  </>
                ),
              },
              {
                value: "urgent",
                disabled: !sameDay && !urgent,
                label: (
                  <>
                    <Zap size={18} aria-hidden="true" />
                    <span className="seg-text">
                      <b>{t("urgent")}</b>
                      <small>{t("urgentFeeBody", { fee: money(URGENT_FEE) })}</small>
                    </span>
                  </>
                ),
              },
            ]}
          />
          {!sameDay && <p className="hint">{t("urgentUnavailable", { name: tr(p.name) })}</p>}
        </fieldset>
      )}
      {!urgent && matches.length > 0 && (
        <div className="match-times">
          {matches.map((m) =>
            m.free ? (
              <button
                key={m.date + m.time}
                type="button"
                className={`match-time${date === m.date && time === m.time ? " on" : ""}`}
                aria-pressed={date === m.date && time === m.time}
                onClick={() => onChange({ date: m.date, time: m.time })}
              >
                <Link2 size={18} aria-hidden="true" />
                <span>
                  <b>{t("sameAsVisit", { services: m.label })}</b>
                  <small>{m.when}</small>
                </span>
                {date === m.date && time === m.time && <Check className="match-check" size={18} aria-hidden="true" />}
              </button>
            ) : (
              <p key={m.date + m.time} className="hint match-busy">
                {t("notFreeAt", { name: tr(p.name), services: m.label, when: m.when })}
              </p>
            ),
          )}
        </div>
      )}
      {!urgent && (
        <fieldset className="choice-group">
          <legend>{t("chooseDay")}</legend>
          <div className="day-strip">
            {days.map((d, i) => {
              const open = slotsFor(p, d, false).some((s) => s.available);
              return (
                <label key={d} className={`day${open ? "" : " disabled"}`}>
                  <input type="radio" name="day" disabled={!open} checked={date === d} onChange={() => onChange({ date: d, time: "" })} />
                  <span className="day-top">{i === 0 ? t("today") : i === 1 ? t("tomorrow") : weekday(d, lang)}</span>
                  <span className="day-num">{dayNumber(d)}</span>
                  <span className="day-sub">{open ? "" : t("full")}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      <fieldset className="choice-group" aria-describedby={error ? "time-error" : undefined}>
        <legend>{t("chooseTime")}</legend>
        {urgent && <p className="hint">{t("urgentWindow")}</p>}
        {slots.length ? (
          <div className={`time-grid${urgent ? " windows" : ""}`}>
            {slots.map((s) => (
              <label key={s.time} className={`time${s.available ? "" : " disabled"}`}>
                <input type="radio" name="time" disabled={!s.available} checked={time === s.time} onChange={() => onChange({ time: s.time })} />
                <span>
                  <bdi>{formatTime(s.time, lang)}</bdi>
                  {urgent && (
                    <>
                      {" – "}
                      <bdi>{formatTime(plusHours(s.time, 2), lang)}</bdi>
                    </>
                  )}
                </span>
                {!s.available && <small>{t("booked")}</small>}
              </label>
            ))}
          </div>
        ) : (
          <p className="notice">{t("noTimesToday")}</p>
        )}
        {error && <FieldError id="time-error">{error}</FieldError>}
      </fieldset>
    </>
  );
}

/** Downscale to at most 960px and re-encode as JPEG so a phone photo fits in browser storage. */
async function compress(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 960 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function PhotoField({ value, onChange }: { value?: string; onChange: (photo?: string) => void }) {
  const { t } = useApp();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(false);
  return (
    <fieldset className="choice-group photo-field">
      <legend>
        {t("photoTitle")} <span className="optional">({t("optional")})</span>
      </legend>
      <p className="hint">{t("photoBody")}</p>
      <input
        ref={input}
        id="photo-input"
        className="visually-hidden"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={async (e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (!file) return;
          try {
            onChange(await compress(file));
            setError(false);
          } catch {
            setError(true);
          }
        }}
      />
      {value ? (
        <div className="photo-preview">
          <img src={value} alt={t("photoAlt")} />
          <div className="photo-actions">
            <label htmlFor="photo-input" className="button ghost small">
              <Camera size={16} aria-hidden="true" />
              {t("replacePhoto")}
            </label>
            <button type="button" className="text-button" onClick={() => onChange(undefined)}>
              <X size={16} aria-hidden="true" />
              {t("removePhoto")}
            </button>
          </div>
        </div>
      ) : (
        <label htmlFor="photo-input" className="photo-drop">
          <ImagePlus size={24} aria-hidden="true" />
          <span>{t("addPhoto")}</span>
        </label>
      )}
      {error && <FieldError>{t("photoError")}</FieldError>}
    </fieldset>
  );
}
