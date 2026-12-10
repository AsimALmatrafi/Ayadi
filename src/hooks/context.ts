import { createContext, useContext, useEffect } from "react";
import type { Contact, DraftVisit, Lang, Order, Theme } from "../data";
import type { Key, PluralKey } from "../i18n";
import type { CategorySlug, Provider, Text } from "../content";

export type AppState = {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** the theme on screen */
  theme: Theme;
  /** what the person chose: a theme, or "auto" to follow the device */
  themeChoice: Theme | "auto";
  setThemeChoice: (c: Theme | "auto") => void;
  toggleTheme: () => void;
  /** Interface copy, with optional {placeholders}. */
  t: (k: Key, vars?: Record<string, string | number>) => string;
  /** Pick the current language from a bilingual content value. */
  tr: (text: Text) => string;
  pl: (k: PluralKey, n: number) => string;
  /** "120 SAR": every price is one number, the same with every professional */
  money: (n: number) => string;
  /** a professional's rating and review count, including the ratings this customer gave */
  stats: (p: Provider) => { rating: number; reviewCount: number };
  duration: (mins: readonly [number, number]) => string;
  /** services ticked on the home or services page, before starting */
  picks: CategorySlug[];
  togglePick: (slug: CategorySlug) => void;
  clearPicks: () => void;
  /** services still to go through, in order, after "Continue" */
  queue: CategorySlug[];
  setQueue: (q: CategorySlug[]) => void;
  /** the order basket: visits waiting for checkout */
  cart: DraftVisit[];
  putInCart: (v: DraftVisit) => boolean;
  removeFromCart: (key: string) => void;
  setCart: (items: DraftVisit[]) => boolean;
  contact: Contact;
  setContact: (c: Contact) => void;
  orders: Order[];
  saveOrders: (o: Order[]) => boolean;
  /** A short toast; pass undo to offer an Undo button (user control and freedom). */
  notify: (message: string, undo?: () => void) => void;
  reducedMotion: boolean;
};
export const Context = createContext<AppState | null>(null);
export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error("Ayadi context missing");
  return value;
}
/** Sets the browser tab title, e.g. "Plumbing · Ayadi". */
export function useTitle(title: string | undefined) {
  const { t } = useApp();
  useEffect(() => {
    document.title = title ? `${title} · ${t("brand")}` : `${t("brand")} · ${t("tagline")}`;
  }, [title, t]);
}
