import React, { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { MapPin, Clock, Navigation, AlertTriangle } from "lucide-react";
import { useSettings } from "@core/context/SettingsContext";
import { useLocation as useCustomerLocation } from "../../context/LocationContext";
import MapPicker from "@shared/components/MapPicker";

function distanceKmBetween(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

function formatTime12Hour(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return "";
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return timeStr;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function parseMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function computeLocalStoreStatus(settings) {
  if (settings?.storeStatus && typeof settings.storeStatus.isOpen === "boolean") {
    return settings.storeStatus;
  }

  const openingTime = settings?.storeOpeningTime || "06:00";
  const closingTime = settings?.storeClosingTime || "23:00";
  const openingLabel = formatTime12Hour(openingTime);
  const closingLabel = formatTime12Hour(closingTime);

  if (settings?.isStoreManuallyClosed) {
    return {
      isOpen: false,
      openingLabel,
      closingLabel,
      message: `Store is currently closed. Store timings: ${openingLabel} - ${closingLabel}`,
    };
  }

  if (settings?.enforceStoreHours === false) {
    return { isOpen: true, openingLabel, closingLabel, message: "" };
  }

  const openMins = parseMinutes(openingTime);
  const closeMins = parseMinutes(closingTime);
  if (openMins === null || closeMins === null || openMins === closeMins) {
    return { isOpen: true, openingLabel, closingLabel, message: "" };
  }

  const now = new Date();
  let currentMins;
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: settings?.timezone || "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === "hour")?.value);
    const m = Number(parts.find((p) => p.type === "minute")?.value);
    currentMins = (h === 24 ? 0 : h) * 60 + m;
  } catch {
    currentMins = (now.getUTCHours() * 60 + now.getUTCMinutes() + 330) % 1440;
  }

  const isOpen =
    openMins < closeMins
      ? currentMins >= openMins && currentMins < closeMins
      : currentMins >= openMins || currentMins < closeMins;

  return {
    isOpen,
    openingLabel,
    closingLabel,
    message: isOpen
      ? ""
      : `Store is closed right now. Open timings: ${openingLabel} - ${closingLabel}`,
  };
}

const EXEMPT_PREFIXES = [
  "/addresses",
  "/orders",
  "/transactions",
  "/support",
  "/chat",
  "/terms",
  "/privacy",
  "/about",
  "/profile",
  "/settings",
];

const StoreAvailabilityGuard = ({ children }) => {
  const { settings } = useSettings();
  const { currentLocation, updateLocation, fetchAndCacheLocation, isFetchingLocation } =
    useCustomerLocation();
  const { pathname } = useLocation();
  const [isMapOpen, setIsMapOpen] = useState(false);

  const isExemptRoute = EXEMPT_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );

  const storeStatus = useMemo(() => computeLocalStoreStatus(settings), [settings]);

  const radiusStatus = useMemo(() => {
    const enforce = settings?.enforceDeliveryRadius !== false;
    const radiusKm = Number(settings?.deliveryRadiusKm ?? 10);
    const storeLat = Number(settings?.storeLocation?.lat);
    const storeLng = Number(settings?.storeLocation?.lng);
    const hasStoreCoords =
      settings?.storeLocation?.lat != null &&
      settings?.storeLocation?.lng != null &&
      Number.isFinite(storeLat) &&
      Number.isFinite(storeLng);

    if (!enforce || !hasStoreCoords || radiusKm <= 0) {
      return { blocked: false, distanceKm: null, radiusKm };
    }

    const custLat = Number(currentLocation?.latitude);
    const custLng = Number(currentLocation?.longitude);
    const hasCustomerCoords =
      currentLocation?.latitude != null &&
      currentLocation?.longitude != null &&
      Number.isFinite(custLat) &&
      Number.isFinite(custLng);

    if (!hasCustomerCoords) {
      return { blocked: false, distanceKm: null, radiusKm };
    }

    const distanceKm = distanceKmBetween(storeLat, storeLng, custLat, custLng);
    return {
      blocked: distanceKm > radiusKm,
      distanceKm,
      radiusKm,
    };
  }, [settings, currentLocation]);

  const handleUseCurrentLocation = async () => {
    await fetchAndCacheLocation();
  };

  if (radiusStatus.blocked && !isExemptRoute) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 to-white flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-8 space-y-6">
          <div className="mx-auto h-20 w-20 rounded-full bg-rose-50 flex items-center justify-center">
            <MapPin className="h-10 w-10 text-rose-500" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              We don&apos;t deliver here yet
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              We currently deliver within{" "}
              <span className="font-bold text-slate-900">{radiusStatus.radiusKm} km</span>{" "}
              of our store. Your selected location is{" "}
              <span className="font-bold text-rose-600">
                {radiusStatus.distanceKm} km away
              </span>
              .
            </p>
          </div>

          {currentLocation?.name && (
            <div className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3 text-xs text-slate-600 flex items-center gap-2 justify-center">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{currentLocation.name}</span>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsMapOpen(true)}
              className="w-full py-3.5 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-all active:scale-[0.98]"
            >
              Change Delivery Location
            </button>
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={isFetchingLocation}
              className="w-full py-3.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              <Navigation className="h-4 w-4" />
              {isFetchingLocation ? "Detecting location..." : "Use My Current Location"}
            </button>
          </div>

          {!storeStatus.isOpen && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-800 flex items-center justify-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>
                Store timings: {storeStatus.openingLabel} - {storeStatus.closingLabel}
              </span>
            </div>
          )}
        </div>

        {isMapOpen && (
          <MapPicker
            isOpen={isMapOpen}
            onClose={() => setIsMapOpen(false)}
            onConfirm={(loc) => {
              updateLocation({
                name: loc.address || `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`,
                city: loc.city || currentLocation?.city || "",
                state: loc.state || currentLocation?.state || "",
                pincode: loc.pincode || currentLocation?.pincode || "",
                latitude: loc.lat,
                longitude: loc.lng,
                time: settings?.deliveryEtaText || "15-30 min",
              });
              setIsMapOpen(false);
            }}
            initialLocation={
              currentLocation?.latitude && currentLocation?.longitude
                ? { lat: currentLocation.latitude, lng: currentLocation.longitude }
                : null
            }
          />
        )}
      </div>
    );
  }

  return (
    <>
      {!storeStatus.isOpen && (
        <div className="sticky top-0 z-[60] w-full bg-rose-600 text-white px-4 py-2.5 shadow-md">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-2 text-center text-xs sm:text-sm font-bold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Store is currently closed.{" "}
              {storeStatus.openingLabel && storeStatus.closingLabel
                ? `Open timings: ${storeStatus.openingLabel} – ${storeStatus.closingLabel}`
                : "Please check back later."}
            </span>
          </div>
        </div>
      )}
      {children}
    </>
  );
};

export default StoreAvailabilityGuard;
