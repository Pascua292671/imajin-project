const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

async function apiRequest(path: string) {
  const cleanBase = API_BASE.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  const res = await fetch(`${cleanBase}${cleanPath}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  return {
    ok: res.ok,
    status: res.status,
    data,
  };
}

function qs(params: Record<string, string>) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value?.trim()) {
      search.set(key, value.trim());
    }
  });

  const query = search.toString();
  return query ? `?${query}` : "";
}

export function discoverArtists(params: {
  q?: string;
  genre?: string;
  city?: string;
}) {
  return apiRequest(`/api/discover/artists${qs(params as Record<string, string>)}`);
}

export function discoverSessionists(params: {
  q?: string;
  genre?: string;
  city?: string;
}) {
  return apiRequest(`/api/discover/sessionists${qs(params as Record<string, string>)}`);
}