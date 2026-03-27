const PSGC_BASE_V1 = "https://psgc.cloud/api";

const NCR_REGION_CODE = "130000000";

export type CityMunicipalityItem = {
  code: string;
  name: string;
  oldName?: string | null;
  isCapital?: boolean;
  districtCode?: string | null;
  provinceCode?: string | null;
  regionCode?: string | null;
};

export type BarangayItem = {
  code: string;
  name: string;
  oldName?: string | null;
  cityCode?: string | null;
  municipalityCode?: string | null;
  districtCode?: string | null;
  provinceCode?: string | null;
  regionCode?: string | null;
};

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`PSGC request failed: ${res.status}`);
  }

  return res.json();
}

export async function getMetroManilaCities(): Promise<CityMunicipalityItem[]> {
  const url = `${PSGC_BASE_V1}/cities-municipalities/?region_code=${encodeURIComponent(
    NCR_REGION_CODE
  )}`;

  const items = await fetchJSON<CityMunicipalityItem[]>(url);

  return [...items].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getBarangaysByCityCode(
  cityCode: string
): Promise<BarangayItem[]> {
  const url = `${PSGC_BASE_V1}/cities-municipalities/${encodeURIComponent(
    cityCode
  )}/barangays/`;

  const items = await fetchJSON<BarangayItem[]>(url);

  return [...items].sort((a, b) => a.name.localeCompare(b.name));
}