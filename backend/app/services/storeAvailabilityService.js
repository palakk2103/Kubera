import { distanceMeters } from "../utils/geoUtils.js";

function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function formatTime12Hour(timeStr) {
  const mins = parseTimeToMinutes(timeStr);
  if (mins === null) return timeStr || "";
  const hours24 = Math.floor(mins / 60);
  const minutes = mins % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;
}

function getCurrentMinutesInTimezone(timezone = "Asia/Kolkata", now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone || "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);
    const hourPart = Number(parts.find((p) => p.type === "hour")?.value);
    const minutePart = Number(parts.find((p) => p.type === "minute")?.value);
    if (Number.isFinite(hourPart) && Number.isFinite(minutePart)) {
      return (hourPart === 24 ? 0 : hourPart) * 60 + minutePart;
    }
  } catch {
    // Fallback to IST offset (+05:30)
  }
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  return (utcMinutes + 330) % 1440;
}

export function evaluateStoreStatus(settings = {}, now = new Date()) {
  const openingTime = settings?.storeOpeningTime || "06:00";
  const closingTime = settings?.storeClosingTime || "23:00";
  const openingLabel = formatTime12Hour(openingTime);
  const closingLabel = formatTime12Hour(closingTime);
  const isManuallyClosed = Boolean(settings?.isStoreManuallyClosed);
  const enforceStoreHours = settings?.enforceStoreHours !== false;
  const timezone = settings?.timezone || "Asia/Kolkata";

  if (isManuallyClosed) {
    return {
      isOpen: false,
      reason: "manual",
      isManuallyClosed: true,
      openingTime,
      closingTime,
      openingLabel,
      closingLabel,
      message: `Store is currently closed. Store timings: ${openingLabel} - ${closingLabel}`,
    };
  }

  if (!enforceStoreHours) {
    return {
      isOpen: true,
      reason: "always_open",
      isManuallyClosed: false,
      openingTime,
      closingTime,
      openingLabel,
      closingLabel,
      message: `Open now (${openingLabel} - ${closingLabel})`,
    };
  }

  const openMins = parseTimeToMinutes(openingTime);
  const closeMins = parseTimeToMinutes(closingTime);
  if (openMins === null || closeMins === null || openMins === closeMins) {
    return {
      isOpen: true,
      reason: "invalid_schedule",
      isManuallyClosed: false,
      openingTime,
      closingTime,
      openingLabel,
      closingLabel,
      message: "",
    };
  }

  const currentMins = getCurrentMinutesInTimezone(timezone, now);
  const isOpen =
    openMins < closeMins
      ? currentMins >= openMins && currentMins < closeMins
      : currentMins >= openMins || currentMins < closeMins;

  return {
    isOpen,
    reason: isOpen ? "open" : "outside_hours",
    isManuallyClosed: false,
    openingTime,
    closingTime,
    openingLabel,
    closingLabel,
    message: isOpen
      ? `Open now (${openingLabel} - ${closingLabel})`
      : `Store is closed right now. Open timings: ${openingLabel} - ${closingLabel}`,
  };
}

export function checkCustomerDeliveryRadius(settings = {}, customerLocation = null) {
  const radiusKm = Number(settings?.deliveryRadiusKm ?? 10);
  const enforce = settings?.enforceDeliveryRadius !== false;
  const storeLat = Number(settings?.storeLocation?.lat);
  const storeLng = Number(settings?.storeLocation?.lng);
  const hasStoreLocation =
    settings?.storeLocation?.lat != null &&
    settings?.storeLocation?.lng != null &&
    Number.isFinite(storeLat) &&
    Number.isFinite(storeLng);

  if (!enforce || !hasStoreLocation || radiusKm <= 0) {
    return {
      withinRadius: true,
      configured: hasStoreLocation,
      distanceKm: null,
      radiusKm,
    };
  }

  const custLat = Number(customerLocation?.lat);
  const custLng = Number(customerLocation?.lng);
  const hasCustomerLocation =
    customerLocation?.lat != null &&
    customerLocation?.lng != null &&
    Number.isFinite(custLat) &&
    Number.isFinite(custLng);

  if (!hasCustomerLocation) {
    return {
      withinRadius: true,
      configured: true,
      distanceKm: null,
      radiusKm,
      missingCustomerLocation: true,
    };
  }

  const distM = distanceMeters(storeLat, storeLng, custLat, custLng);
  const distanceKm = Number((distM / 1000).toFixed(2));

  return {
    withinRadius: distanceKm <= radiusKm,
    configured: true,
    distanceKm,
    radiusKm,
  };
}
