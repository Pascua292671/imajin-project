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

export function getPublicArtistProfile(username: string) {
  return apiRequest(`/api/public/artist/${encodeURIComponent(username)}`);
}

export function getPublicSessionistProfile(username: string) {
  return apiRequest(`/api/public/sessionist/${encodeURIComponent(username)}`);
}

export function getPublicOrganizerProfile(username: string) {
  return apiRequest(`/api/public/organizer/${encodeURIComponent(username)}`);
}

export function getPublicCustomerProfile(username: string) {
  return apiRequest(`/api/public/customer/${encodeURIComponent(username)}`);
}