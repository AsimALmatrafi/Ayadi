import type { HomeLocation } from "../data";

export type CityId = "madinah" | "riyadh" | "jeddah" | "makkah" | "dammam";
export const cities: CityId[] = ["madinah", "riyadh", "jeddah", "makkah", "dammam"];
export const DEFAULT_CITY: CityId = "madinah";
export const cityCenters: Record<CityId, { lat: number; lng: number }> = {
  madinah: { lat: 24.4672, lng: 39.6111 },
  riyadh: { lat: 24.7136, lng: 46.6753 },
  jeddah: { lat: 21.5433, lng: 39.1728 },
  makkah: { lat: 21.3891, lng: 39.8579 },
  dammam: { lat: 26.4207, lng: 50.0888 },
};
/** A few well-known districts per city, offered as typing suggestions. */
export const districts: Record<CityId, [string, string][]> = {
  madinah: [
    ["Quba", "قباء"],
    ["Al Aziziyah", "العزيزية"],
    ["Al Awali", "العوالي"],
    ["Shuran", "شوران"],
    ["Al Khalidiyah", "الخالدية"],
    ["Al Iskan", "الإسكان"],
    ["Al Ranuna", "الرانوناء"],
    ["Sayed Al Shuhada", "سيد الشهداء"],
    ["Bani Haritha", "بني حارثة"],
    ["Al Uyun", "العيون"],
  ],
  riyadh: [
    ["Al Olaya", "العليا"],
    ["Al Malqa", "الملقا"],
    ["Al Yasmin", "الياسمين"],
    ["Al Nakheel", "النخيل"],
  ],
  jeddah: [
    ["Al Rawdah", "الروضة"],
    ["Al Salamah", "السلامة"],
    ["Al Hamra", "الحمراء"],
    ["Obhur", "أبحر"],
  ],
  makkah: [
    ["Al Aziziyah", "العزيزية"],
    ["Al Shawqiyah", "الشوقية"],
    ["Al Awali", "العوالي"],
  ],
  dammam: [
    ["Al Faisaliyah", "الفيصلية"],
    ["Al Shati", "الشاطئ"],
    ["Al Mazruiyah", "المزروعية"],
  ],
};

export const emptyLocation = (): HomeLocation => ({
  city: DEFAULT_CITY,
  district: "",
  street: "",
  building: "",
  shortCode: "",
});

export type LocationField = "district" | "street" | "building" | "shortCode";
export const locationFields: LocationField[] = ["district", "street", "building", "shortCode"];
export type LocationError =
  | "districtRequired"
  | "streetRequired"
  | "buildingRequired"
  | "shortCodeInvalid";

export function validPin(pin: HomeLocation["pin"]) {
  return (
    !!pin &&
    Number.isFinite(pin.lat) &&
    Number.isFinite(pin.lng) &&
    Math.abs(pin.lat) <= 90 &&
    Math.abs(pin.lng) <= 180
  );
}
export const SHORT_CODE = /^[A-Za-z]{4}\d{4}$/;
export function locationErrors(l: HomeLocation) {
  const errors: Partial<Record<LocationField, LocationError>> = {};
  if (l.district.trim().length < 2) errors.district = "districtRequired";
  if (l.street.trim().length < 2) errors.street = "streetRequired";
  if (!/^[\p{L}\p{N}][\p{L}\p{N}\s/-]{0,9}$/u.test(l.building.trim())) errors.building = "buildingRequired";
  if (l.shortCode.trim() && !SHORT_CODE.test(l.shortCode.replace(/\s/g, "")))
    errors.shortCode = "shortCodeInvalid";
  return errors;
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dlat = (b.lat - a.lat) * rad,
    dlng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dlat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dlng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
}
/** The service city closest to a point, if it is within 80 km. */
export function cityNear(pin: { lat: number; lng: number }): CityId | null {
  const [best] = cities
    .map((c) => [c, distanceKm(pin, cityCenters[c])] as const)
    .sort((a, b) => a[1] - b[1]);
  return best[1] <= 80 ? best[0] : null;
}
export function geoErrorKey(code: number) {
  return code === 1 ? "geoDenied" : code === 3 ? "geoTimeout" : "geoUnavailable";
}
