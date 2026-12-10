import type { Contact } from "../data";
import { locationErrors, locationFields, type LocationField, type LocationError } from "./location.ts";

export type DetailField = "name" | "phone" | LocationField;
export const detailFields: DetailField[] = ["name", "phone", ...locationFields];
export type DetailError = "nameRequired" | "invalidPhone" | LocationError;

/** Accepts 05XXXXXXXX, +9665XXXXXXXX or 9665XXXXXXXX, with optional spaces or dashes. */
export function normalizePhone(raw: string) {
  const digits = raw.replace(/[\s-]/g, "").replace(/^\+/, "");
  if (/^9665\d{8}$/.test(digits)) return "0" + digits.slice(3);
  return digits;
}
export function validPhone(raw: string) {
  return /^05\d{8}$/.test(normalizePhone(raw));
}
export function validateDetails(draft: Pick<Contact, "name" | "phone" | "location">) {
  const errors: Partial<Record<DetailField, DetailError>> = { ...locationErrors(draft.location) };
  if (draft.name.trim().length < 2) errors.name = "nameRequired";
  if (!validPhone(draft.phone)) errors.phone = "invalidPhone";
  return errors;
}
