import { getRedisClient } from "../config/redis.js";
import { writeRoutePolyline, getRoutePolyline } from "./firebaseService.js";
import { distanceMeters } from "../utils/geoUtils.js";

const ROUTES_API_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";
const ROUTES_FIELD_MASK =
  "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline,routes.viewport";

const TRAVEL_MODE_MAP = {
  driving: "DRIVE",
  walking: "WALK",
  bicycling: "BICYCLE",
  transit: "TRANSIT",
};

const ROUTE_CACHE_TTL_SEC = () =>
  parseInt(process.env.ROUTE_CACHE_TTL_SEC || "900", 10);
const ROUTE_CACHE_MATCH_THRESHOLD_M = () =>
  parseInt(process.env.ROUTE_CACHE_MATCH_THRESHOLD_METERS || "150", 10);

function roundCoord(n) {
  return Math.round(n * 1e5) / 1e5;
}

/** Bump when route payload shape changes (invalidates Redis entries). */
function cacheKey(origin, dest, mode) {
  return `route:v4:${roundCoord(origin.lat)},${roundCoord(origin.lng)}:${roundCoord(dest.lat)},${roundCoord(dest.lng)}:${mode}`;
}

/** Parse Routes API v2 duration string (e.g. "345s") into integer seconds. */
function parseDurationSeconds(durationStr) {
  if (typeof durationStr === "number" && Number.isFinite(durationStr)) {
    return Math.round(durationStr);
  }
  if (typeof durationStr !== "string") return null;
  const match = durationStr.match(/^(\d+(?:\.\d+)?)s$/);
  return match ? Math.round(Number(match[1])) : null;
}

/** Convert Routes API v2 viewport ({ low, high }) to legacy-compatible bounds. */
function viewportToBounds(viewport) {
  const low = viewport?.low;
  const high = viewport?.high;
  if (
    typeof low?.latitude !== "number" ||
    typeof low?.longitude !== "number" ||
    typeof high?.latitude !== "number" ||
    typeof high?.longitude !== "number"
  ) {
    return null;
  }
  return {
    southwest: { lat: low.latitude, lng: low.longitude },
    northeast: { lat: high.latitude, lng: high.longitude },
  };
}

/**
 * Returns { polyline, bounds, distanceMeters } from Directions API with Redis cache.
 */
function degradedPayload() {
  return { polyline: null, bounds: null, distanceMeters: null, duration: null, degraded: true };
}

function hasValidPoint(point) {
  return (
    point &&
    typeof point.lat === "number" &&
    typeof point.lng === "number" &&
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng)
  );
}

function isRouteCacheCompatible(cached, origin, dest, phase, mode) {
  if (!cached?.polyline) return false;
  if ((cached.phase || "pickup") !== phase) return false;
  if ((cached.mode || "driving") !== mode) return false;
  if (!hasValidPoint(origin) || !hasValidPoint(dest)) return false;
  if (!hasValidPoint(cached.origin) || !hasValidPoint(cached.destination)) {
    return false;
  }

  const originDrift = distanceMeters(
    origin.lat,
    origin.lng,
    cached.origin.lat,
    cached.origin.lng,
  );
  const destDrift = distanceMeters(
    dest.lat,
    dest.lng,
    cached.destination.lat,
    cached.destination.lng,
  );

  const threshold = Math.max(25, ROUTE_CACHE_MATCH_THRESHOLD_M());
  return originDrift <= threshold && destDrift <= threshold;
}

/**
 * Returns { polyline, bounds, distanceMeters, degraded } from Routes API (New) with Redis + Firebase cache.
 * Requires GOOGLE_MAPS_API_KEY and Routes API enabled in Google Cloud (billing on).
 * Does not cache failed or empty routes so fixing the key takes effect immediately.
 * 
 * @param {Object} origin - { lat, lng }
 * @param {Object} dest - { lat, lng }
 * @param {string} mode - "driving" | "walking" | "bicycling" | "transit"
 * @param {string} orderId - Optional order ID for Firebase caching
 * @param {string} phase - "pickup" | "delivery"
 */
export async function getCachedRoute(origin, dest, mode = "driving", orderId = null, phase = "pickup") {
  // Try Firebase cache first if orderId is provided
  if (orderId) {
    try {
      const firebaseRoute = await getRoutePolyline(orderId);
      const cachedPhase = firebaseRoute?.phase || "pickup";
      if (isRouteCacheCompatible(firebaseRoute, origin, dest, phase, mode)) {
        return {
          polyline: firebaseRoute.polyline,
          bounds: firebaseRoute.bounds,
          distanceMeters: firebaseRoute.distance,
          duration: firebaseRoute.duration,
          degraded: false,
          source: 'firebase',
          phase: cachedPhase,
        };
      }
    } catch {
      /* ignore firebase cache errors */
    }
  }

  // Try Redis cache
  const redis = getRedisClient();
  const key = cacheKey(origin, dest, mode);
  if (redis) {
    try {
      const cached = await redis.get(key);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.polyline && !parsed.degraded) {
          return { ...parsed, source: 'redis', phase };
        }
      }
    } catch {
      /* ignore */
    }
  }

  const apiKey =
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
    process.env.GOOGLE_MAPS_SERVER_KEY?.trim();
  if (!apiKey) {
    return degradedPayload();
  }

  try {
    const travelMode = TRAVEL_MODE_MAP[mode] || "DRIVE";
    const resp = await fetch(ROUTES_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": ROUTES_FIELD_MASK,
      },
      body: JSON.stringify({
        origin: {
          location: { latLng: { latitude: origin.lat, longitude: origin.lng } },
        },
        destination: {
          location: { latLng: { latitude: dest.lat, longitude: dest.lng } },
        },
        travelMode,
        polylineQuality: "HIGH_QUALITY",
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!resp.ok) {
      return degradedPayload();
    }

    const data = await resp.json();
    const route = data?.routes?.[0];
    const encodedPolyline = route?.polyline?.encodedPolyline || null;
    const distanceMetersVal =
      typeof route?.distanceMeters === "number" ? route.distanceMeters : null;
    const duration = parseDurationSeconds(route?.duration);
    const bounds = viewportToBounds(route?.viewport);

    if (!encodedPolyline) {
      return degradedPayload();
    }

    const payload = {
      polyline: encodedPolyline,
      bounds,
      distanceMeters: distanceMetersVal,
      duration,
      degraded: false,
      source: 'api',
      phase,
    };

    // Cache in Redis
    if (redis) {
      try {
        await redis.set(key, JSON.stringify(payload), "EX", ROUTE_CACHE_TTL_SEC());
      } catch {
        /* ignore */
      }
    }

    // Cache in Firebase if orderId is provided
    if (orderId) {
      try {
        await writeRoutePolyline(orderId, {
          polyline: encodedPolyline,
          phase,
          origin,
          destination: dest,
          mode,
          bounds,
          distance: distanceMetersVal,
          duration,
        });
      } catch {
        /* ignore firebase write errors */
      }
    }

    return payload;
  } catch {
    return degradedPayload();
  }
}
