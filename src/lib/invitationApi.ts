const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

async function apiRequest(path: string, options: RequestInit = {}) {
  const cleanBase = API_BASE.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  const res = await fetch(`${cleanBase}${cleanPath}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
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

export function createInvitation(payload: {
  event_id: string;
  recipient_role: "artist" | "sessionist";
  recipient_user_id: number;
  message?: string;
}) {
  return apiRequest("/api/invitations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getSentInvitations() {
  return apiRequest("/api/invitations/sent");
}

export function getReceivedInvitations() {
  return apiRequest("/api/invitations/received");
}

export function updateInvitationStatus(
  id: number,
  status: "accepted" | "rejected" | "cancelled"
) {
  return apiRequest(`/api/invitations/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}