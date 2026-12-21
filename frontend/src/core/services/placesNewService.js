const PLACES_AUTOCOMPLETE_URL =
  "https://places.googleapis.com/v1/places:autocomplete";
const PLACES_DETAILS_BASE_URL = "https://places.googleapis.com/v1/places";
const DETAILS_FIELD_MASK =
  "id,formattedAddress,location,addressComponents";

function getApiKey() {
  return import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || "";
}

/** Generate a UUID v4 session token for Places API (New) billing grouping. */
export function createPlacesSessionToken() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/**
 * Fetch place autocomplete suggestions via Places API (New).
 * Returns predictions normalized to `{ place_id, description, structured_formatting }`.
 */
export async function fetchPlaceAutocomplete(
  input,
  {
    regionCodes = ["in"],
    locationBias = null,
    sessionToken = null,
    maxResults = 5,
    signal = undefined,
  } = {},
) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("Google Maps API key is missing");
  }

  const body = {
    input,
    includedRegionCodes: regionCodes,
  };

  if (sessionToken) {
    body.sessionToken = sessionToken;
  }

  if (
    locationBias &&
    Number.isFinite(locationBias.latitude) &&
    Number.isFinite(locationBias.longitude)
  ) {
    body.locationBias = {
      circle: {
        center: {
          latitude: locationBias.latitude,
          longitude: locationBias.longitude,
        },
        radius: locationBias.radius || 30000,
      },
    };
  }

  const resp = await fetch(PLACES_AUTOCOMPLETE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!resp.ok) {
    throw new Error("Google search is temporarily unavailable");
  }

  const data = await resp.json();
  const suggestions = Array.isArray(data?.suggestions) ? data.suggestions : [];

  return suggestions
    .map((item) => item?.placePrediction)
    .filter((p) => p && p.placeId)
    .slice(0, maxResults)
    .map((p) => ({
      place_id: p.placeId,
      description: p.text?.text || "",
      structured_formatting: {
        main_text:
          p.structuredFormat?.mainText?.text || p.text?.text || "",
        secondary_text: p.structuredFormat?.secondaryText?.text || "",
      },
    }));
}

/**
 * Resolve coordinates and address components for a placeId via Places API (New).
 */
export async function fetchPlaceDetails(
  placeId,
  { sessionToken = null, signal = undefined } = {},
) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("Google Maps API key is missing");
  }
  if (!placeId) {
    throw new Error("placeId is required");
  }

  const headers = {
    "X-Goog-Api-Key": apiKey,
    "X-Goog-FieldMask": DETAILS_FIELD_MASK,
  };
  if (sessionToken) {
    headers["X-Goog-Session-Token"] = sessionToken;
  }

  const resp = await fetch(
    `${PLACES_DETAILS_BASE_URL}/${encodeURIComponent(placeId)}`,
    { headers, signal },
  );

  if (!resp.ok) {
    throw new Error("Could not resolve selected location");
  }

  const data = await resp.json();
  const latitude = data?.location?.latitude;
  const longitude = data?.location?.longitude;

  if (typeof latitude !== "number" || typeof longitude !== "number") {
    throw new Error("Location coordinates not available");
  }

  return {
    placeId: data.id || placeId,
    formattedAddress: data.formattedAddress || "",
    latitude,
    longitude,
    addressComponents: Array.isArray(data.addressComponents)
      ? data.addressComponents
      : [],
  };
}
