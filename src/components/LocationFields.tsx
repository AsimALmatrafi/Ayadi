import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, MapPin, X } from "lucide-react";
import type { HomeLocation } from "../data";
import { useApp } from "../hooks/context";
import {
  cities,
  cityCenters,
  cityNear,
  districts,
  geoErrorKey,
  validPin,
  type LocationField,
  type LocationError,
} from "../utils/location";
import { TextField, describedBy } from "./ui";

type Errors = Partial<Record<LocationField, LocationError>>;

/**
 * One way to give an address: type it. City defaults to Madinah, districts are suggested,
 * and pinning the exact spot on the map is an optional extra that follows the chosen city.
 */
export function LocationFields({
  value,
  onChange,
  errors,
  onBlur,
}: {
  value: HomeLocation;
  onChange: (l: HomeLocation) => void;
  errors: Errors;
  onBlur: (f: LocationField) => void;
}) {
  const { t, lang } = useApp();
  const set = (patch: Partial<HomeLocation>) => onChange({ ...value, ...patch });
  const err = (f: LocationField) => (errors[f] ? t(errors[f]!) : undefined);
  const input = (f: Exclude<LocationField, "shortCode">, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <TextField id={`details-${f}`} label={t(f)} error={err(f)}>
      <input
        id={`details-${f}`}
        value={value[f]}
        onInput={(e) => set({ [f]: e.currentTarget.value })}
        onBlur={() => onBlur(f)}
        aria-invalid={errors[f] ? true : undefined}
        aria-describedby={describedBy(`details-${f}`, false, !!errors[f])}
        {...extra}
      />
    </TextField>
  );
  return (
    <fieldset className="address">
      <legend>{t("address")}</legend>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="details-city">{t("city")}</label>
          <select id="details-city" value={value.city} onChange={(e) => set({ city: e.target.value as HomeLocation["city"] })}>
            {cities.map((c) => (
              <option key={c} value={c}>
                {t(c)}
              </option>
            ))}
          </select>
        </div>
        {input("district", { list: "district-suggestions", autoComplete: "address-level3" })}
        <datalist id="district-suggestions">
          {districts[value.city].map(([en, ar]) => (
            <option key={en} value={lang === "ar" ? ar : en} />
          ))}
        </datalist>
        {input("street", { autoComplete: "address-line1" })}
        {input("building", { inputMode: "numeric", autoComplete: "address-line2" })}
      </div>
      <TextField
        id="details-shortCode"
        label={t("shortCode")}
        optional
        hint={t("shortCodeHint")}
        error={err("shortCode")}
      >
        <input
          id="details-shortCode"
          dir="ltr"
          value={value.shortCode}
          maxLength={9}
          autoCapitalize="characters"
          placeholder="RAMA2929"
          onInput={(e) => set({ shortCode: e.currentTarget.value.toUpperCase() })}
          onBlur={() => onBlur("shortCode")}
          aria-invalid={errors.shortCode ? true : undefined}
          aria-describedby={describedBy("details-shortCode", true, !!errors.shortCode)}
        />
      </TextField>
      <PinMap value={value} onChange={onChange} />
    </fieldset>
  );
}

function PinMap({ value, onChange }: { value: HomeLocation; onChange: (l: HomeLocation) => void }) {
  const { t } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };
  const [tiles, setTiles] = useState<"loading" | "ok" | "failed">("loading");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const pinned = validPin(value.pin);

  // Create the map once.
  useEffect(() => {
    if (!box.current) return;
    const c = latest.current.value.pin ?? cityCenters[latest.current.value.city];
    const m = L.map(box.current, {
      center: [c.lat, c.lng],
      zoom: latest.current.value.pin ? 16 : 12,
      zoomControl: true,
      attributionControl: true,
      scrollWheelZoom: false,
    });
    m.attributionControl.setPrefix(false);
    const layer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    });
    // Leaflet reports "load" even when every tile failed, so count real tile loads.
    let good = 0;
    const timer = setTimeout(() => !good && setTiles("failed"), 8000);
    layer.on("tileload", () => {
      good++;
      setTiles("ok");
    });
    layer.on("load", () => setTiles(good ? "ok" : "failed"));
    layer.addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => {
      const { value: v, onChange: change } = latest.current;
      change({ ...v, pin: { lat: e.latlng.lat, lng: e.latlng.lng } });
      setStatus(t("pinSet"));
    });
    map.current = m;
    const resize = setTimeout(() => m.invalidateSize(), 450);
    return () => {
      clearTimeout(timer);
      clearTimeout(resize);
      m.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  // Follow the chosen city when nothing is pinned.
  useEffect(() => {
    if (map.current && !validPin(value.pin)) {
      const c = cityCenters[value.city];
      map.current.flyTo([c.lat, c.lng], 12, { duration: 0.6 });
    }
  }, [value.city]);

  // Keep the marker in sync with the pin.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (validPin(value.pin)) {
      const ll: [number, number] = [value.pin!.lat, value.pin!.lng];
      if (!marker.current) {
        marker.current = L.marker(ll, {
          icon: L.divIcon({ className: "map-pin", html: "<span></span>", iconSize: [36, 44], iconAnchor: [18, 42] }),
          keyboard: false,
          draggable: true,
        }).addTo(m);
        marker.current.on("dragend", () => {
          const p = marker.current!.getLatLng();
          const { value: v, onChange: change } = latest.current;
          change({ ...v, pin: { lat: p.lat, lng: p.lng } });
        });
      } else marker.current.setLatLng(ll);
    } else if (marker.current) {
      marker.current.remove();
      marker.current = null;
    }
  }, [value.pin?.lat, value.pin?.lng]);

  function locate() {
    if (!("geolocation" in navigator)) return setStatus(t("geoUnavailable"));
    setBusy(true);
    setStatus(t("locating"));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false);
        const pin = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const near = cityNear(pin);
        const v = latest.current.value;
        if (!near) {
          setStatus(t("outsideArea"));
          return;
        }
        latest.current.onChange({ ...v, city: near, pin });
        map.current?.flyTo([pin.lat, pin.lng], 16, { duration: 0.8 });
        setStatus(near !== v.city ? t("cityChanged", { city: t(near) }) : t("pinSet"));
      },
      (e) => {
        setBusy(false);
        setStatus(t(geoErrorKey(e.code) as "geoDenied"));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  return (
    <div className="pin-map">
      <div className="pin-head">
        <div>
          <p className="pin-title">{t("pinTitle")}</p>
          <p className="hint">{t("pinBody")}</p>
        </div>
        <button type="button" className="button ghost small" onClick={locate} disabled={busy}>
          <LocateFixed size={16} aria-hidden="true" />
          {busy ? t("locating") : t("useLocation")}
        </button>
      </div>
      <div className="map-frame">
        <div
          ref={box}
          className="map"
          dir="ltr"
          role="application"
          aria-label={t("mapLabel", { city: t(value.city) })}
        />
        {tiles === "failed" && <p className="map-offline">{t("mapOffline")}</p>}
      </div>
      <div className="pin-status">
        <p aria-live="polite">
          {pinned && <MapPin size={14} aria-hidden="true" />}
          {status || (pinned ? t("pinSet") : "")}
        </p>
        {pinned && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              onChange({ ...value, pin: undefined });
              setStatus("");
            }}
          >
            <X size={14} aria-hidden="true" />
            {t("removePin")}
          </button>
        )}
      </div>
    </div>
  );
}
