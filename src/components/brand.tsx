import { useId, useMemo } from "react";
import { useApp } from "../hooks/context";
import type { CategorySlug } from "../content";

/*
 * The Ayadi mark: a house drawn the way a fingertip is, in nested ridges. Skilled hands (the name) leave their
 * touch (the ridges) on your home (the open amber roof and the lit doorway). The ridges carry the eight service
 * colours, two per ridge, and break where one trade hands over to the next, like a real fingerprint.
 * Amber belongs only to the roof and the door: the home's light.
 */
const ROOF = "M4.5 25.35 24 9 43.5 25.35";
const DOOR = "M21.8 39.5V31.2A2.2 2.2 0 0 1 26.2 31.2V39.5Z";
const GAP = 3;
/** Each ridge: its path, where along it the colour changes, and the two services it carries. */
const RIDGES: { d: string; split: number; a: CategorySlug; b: CategorySlug }[] = [
  { d: "M10.5 39.5V24.76L24 13.44 37.5 24.76V39.5", split: 24, a: "plumbing", b: "handyman" },
  { d: "M13.63 39.5V26.23L24 17.53 34.37 26.23V39.5", split: 30, a: "painting", b: "ac" },
  { d: "M16.77 39.5V27.69L24 21.62 31.23 27.69V39.5", split: 17, a: "electrical", b: "carpentry" },
  { d: "M19.9 39.5V29.16L24 25.72 28.1 29.16V39.5", split: 19, a: "cleaning", b: "appliances" },
];

/** The ridges as stroked segments. `colour` gives each service's stroke (one colour for the watermark). */
function Ridges({ colour, weight = 1.8 }: { colour: (s: CategorySlug) => string; weight?: number }) {
  return (
    <g fill="none" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      {RIDGES.map((r, i) => (
        // --i counts from the door outward, so the intro ripples away from the doorway.
        <g key={r.d} className="mark-ridge" style={{ ["--i" as string]: RIDGES.length - 1 - i }}>
          <path d={r.d} strokeDasharray={`${r.split} 200`} stroke={colour(r.a)} />
          <path d={r.d} strokeDasharray="200 200" strokeDashoffset={-(r.split + GAP)} stroke={colour(r.b)} />
        </g>
      ))}
    </g>
  );
}

/**
 * The mark in one colour (currentColor) for patterns and watermarks, with heavier lines so it still reads when
 * it's small and faint. Render once inside <defs>, then <use href="#glyph-{id}">; it's centred on (24, 24).
 */
export function MarkGlyphDef({ id }: { id: string }) {
  return (
    <g id={`glyph-${id}`}>
      <path d={ROOF} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <Ridges colour={() => "currentColor"} weight={2.6} />
      <path d={DOOR} fill="currentColor" />
    </g>
  );
}

/** The drawing's own bounds (eaves to ground), so a bare mark sits tight against the wordmark. */
const BARE_BOX = "3 7 42 35";

/**
 * The mark as it appears on the website: bare, no tile. A tile is the app-icon format (browser tab, phone home
 * screen); in a header it reads as an icon pasted onto the page. Without the tile there's no navy "night" behind
 * it, so the colours come from `--mark-*` tokens tuned per theme: deeper on sand, the bright ones on the dark ground.
 * `size` is the height; the drawing is 1.2 times as wide.
 * `intro` plays the mark once (first page of a visit): the door lights, the ridges spread out from it like a
 * touch, and the roof settles last. Under 0.7 s; off with reduced motion.
 */
export function Mark({ size = 32, title, intro = false }: { size?: number; title?: string; intro?: boolean }) {
  return (
    <svg
      className={`mark${intro ? " intro" : ""}`}
      width={Math.round(size * 1.2)}
      height={size}
      viewBox={BARE_BOX}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path className="mark-roof" d={ROOF} fill="none" stroke="var(--mark-roof)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <Ridges colour={(s) => `var(--mark-${s})`} />
      <path className="mark-door" d={DOOR} fill="var(--mark-door)" />
    </svg>
  );
}

export function Logo({ size = 32, intro = false }: { size?: number; intro?: boolean }) {
  const { lang } = useApp();
  return (
    <span className="logo">
      <Mark size={size} intro={intro} />
      <span className="wordmark" lang={lang}>
        {lang === "ar" ? "أيادي" : "Ayadi"}
      </span>
    </span>
  );
}

/**
 * Brand pattern: the mark repeated on a grid, growing and darkening toward the far edge
 * so it never competes with the text beside it (figure–ground). Mirrors automatically in RTL.
 */
export function BrandPattern({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const marks = useMemo(() => {
    const out: { x: number; y: number; k: number; o: number; d: number }[] = [];
    const W = 520;
    for (let r = 0; r < 6; r++) {
      const big = r % 2 === 1;
      const y = 26 + r * 50;
      for (let c = 0; c < 9; c++) {
        const x = big ? c * 64 + 8 : c * 64 + 40;
        if (x > W - 12) continue;
        const tt = Math.min(1, Math.max(0, x / W));
        const size = big ? 8 + 26 * tt : 5 + 12 * tt;
        out.push({ x, y, k: size / 48, o: 0.05 + 0.5 * Math.pow(tt, 1.35), d: (1 - tt) * 0.55 + r * 0.035 });
      }
    }
    return out;
  }, []);
  return (
    <svg className={`brand-pattern ${className}`} viewBox="0 0 520 300" aria-hidden="true">
      <defs>
        <MarkGlyphDef id={id} />
      </defs>
      {marks.map((m, i) => (
        <g key={i} transform={`translate(${m.x} ${m.y}) scale(${m.k.toFixed(3)})`}>
          <use
            className="pattern-mark"
            href={`#glyph-${id}`}
            x="-24"
            y="-24"
            style={{ opacity: m.o, animationDelay: `${m.d.toFixed(3)}s` }}
          />
        </g>
      ))}
    </svg>
  );
}
