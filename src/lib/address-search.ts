const GEOAPIFY_BASE = "https://api.geoapify.com/v1/geocode/autocomplete";
const GEOAPIFY_API_KEY = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY ?? "";

export type GeoapifySuggestion = {
  properties?: {
    formatted?: string;
    address_line1?: string;
    address_line2?: string;
    street?: string;
    suburb?: string;
    district?: string;
    city?: string;
    county?: string;
    state?: string;
    country?: string;
    postcode?: string;
    lat?: number;
    lon?: number;
    result_type?: string;
  };
};

export async function searchStreetOrVenue(params: {
  text: string;
  city?: string;
  barangay?: string;
  limit?: number;
}): Promise<GeoapifySuggestion[]> {
  const { text, city, barangay, limit = 5 } = params;

  if (!GEOAPIFY_API_KEY) {
    throw new Error("Missing NEXT_PUBLIC_GEOAPIFY_API_KEY");
  }

  const trimmed = text.trim();
  if (!trimmed) return [];

  const combinedQuery = [trimmed, barangay, city, "Metro Manila", "Philippines"]
    .filter(Boolean)
    .join(", ");

  const url =
    `${GEOAPIFY_BASE}?text=${encodeURIComponent(combinedQuery)}` +
    `&filter=countrycode:ph` +
    `&limit=${limit}` +
    `&apiKey=${encodeURIComponent(GEOAPIFY_API_KEY)}`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Geoapify request failed: ${res.status}`);
  }

  const data = await res.json();

  if (Array.isArray(data?.results)) {
    return data.results.map((item: any) => ({
      properties: item,
    }));
  }

  if (Array.isArray(data?.features)) {
    return data.features;
  }

  return [];
}