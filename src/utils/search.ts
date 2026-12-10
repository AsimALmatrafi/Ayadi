import { categories, providers, type Category, type Job, type Provider } from "../content.ts";

/** Lowercases Latin text and folds common Arabic spelling variants so "مكيّف" finds "مكيف". */
export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim();
}
const haystack = new Map<string, string>();
function categoryText(c: Category) {
  if (!haystack.has(c.slug))
    haystack.set(
      c.slug,
      normalize(
        [c.name.en, c.name.ar, c.short.en, c.short.ar, c.keywords, ...c.jobs.flatMap((j) => [j.name.en, j.name.ar])].join(" "),
      ),
    );
  return haystack.get(c.slug)!;
}
function words(q: string) {
  return normalize(q).split(/\s+/).filter(Boolean);
}
/** A term matches when it starts a word, ignoring the Arabic article "ال" ("مكيف" finds "المكيف"). */
function matches(text: string, term: string) {
  return text.split(" ").some((w) => w.startsWith(term) || (w.startsWith("ال") && w.slice(2).startsWith(term)));
}
export function searchCategories(q: string): Category[] {
  const terms = words(q);
  if (!terms.length) return categories;
  return categories.filter((c) => {
    const text = categoryText(c);
    return terms.every((w) => matches(text, w));
  });
}
export function searchProviders(q: string): Provider[] {
  const terms = words(q);
  if (!terms.length) return [];
  return providers.filter((p) => {
    const text = normalize(`${p.name.en} ${p.name.ar}`);
    return terms.every((w) => matches(text, w));
  });
}

/**
 * Jobs that match what was typed, so a search like "leak" can open the service with that job already ticked.
 * Every word must match the job or its service; at least one must match the job itself, so a search for a whole
 * service ("plumber") lists the service, not all its jobs. Inspection visits are never a search answer.
 */
export function searchJobs(q: string, limit = 6): { slug: Category["slug"]; job: Job }[] {
  const terms = words(q);
  if (!terms.length) return [];
  const out: { slug: Category["slug"]; job: Job }[] = [];
  for (const c of categories)
    for (const job of c.jobs) {
      if (job.visit) continue;
      const own = normalize([job.name.en, job.name.ar, job.desc.en, job.desc.ar].join(" "));
      const all = `${normalize([c.name.en, c.name.ar, c.keywords].join(" "))} ${own}`;
      if (terms.every((w) => matches(all, w)) && terms.some((w) => matches(own, w))) out.push({ slug: c.slug, job });
    }
  return out.slice(0, limit);
}
