const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

function cleanUrl(path: string) {
  const base = API_BASE.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

function getToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
}

function buildAuthHeaders(extraHeaders?: HeadersInit): HeadersInit {
  const token = getToken();

  return {
    ...(extraHeaders ?? {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseJsonSafe(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

type UserRole = "customer" | "artist" | "sessionist" | "organizer";

function normalizeProfilePayload(
  role: UserRole,
  payload: {
    user?: Record<string, any>;
    profile?: Record<string, any>;
  }
) {
  const user = { ...(payload.user ?? {}) };
  const profile = { ...(payload.profile ?? {}) };

  if (typeof user.full_name === "string") {
    user.full_name = user.full_name.trim();
  }

  if (typeof user.username === "string") {
    user.username = user.username.trim();
  }

  if (typeof user.phone === "string") {
    user.phone = user.phone.trim();
  }

  if (role === "customer") {
    profile.receive_email_notifications = Boolean(
      profile.receive_email_notifications
    );
    profile.receive_sms_alerts = Boolean(profile.receive_sms_alerts);
  }

  if (role === "artist" || role === "sessionist") {
    if (
      profile.talent_fee === "" ||
      profile.talent_fee === undefined ||
      profile.talent_fee === null
    ) {
      profile.talent_fee = null;
    } else {
      profile.talent_fee = Number(profile.talent_fee);
    }
  }

  if (role === "sessionist") {
    if (
      profile.experience_years === "" ||
      profile.experience_years === undefined ||
      profile.experience_years === null
    ) {
      profile.experience_years = null;
    } else {
      profile.experience_years = Number(profile.experience_years);
    }
  }

  if (profile.profile_image_url === "") {
    profile.profile_image_url = null;
  }

  if (profile.cover_image_url === "") {
    profile.cover_image_url = null;
  }

  return { user, profile };
}

export async function getMyProfile() {
  const res = await fetch(cleanUrl("/api/profile/me"), {
    method: "GET",
    headers: buildAuthHeaders({
      "Content-Type": "application/json",
    }),
    credentials: "include",
    cache: "no-store",
  });

  const data = await parseJsonSafe(res);

  return {
    ok: res.ok,
    status: res.status,
    data,
  };
}

export async function saveMyProfile(
  role: UserRole,
  payload: {
    user: Record<string, any>;
    profile: Record<string, any>;
  }
) {
  const normalizedPayload = normalizeProfilePayload(role, payload);

  const res = await fetch(cleanUrl("/api/profile/me"), {
    method: "PUT",
    headers: buildAuthHeaders({
      "Content-Type": "application/json",
    }),
    credentials: "include",
    body: JSON.stringify(normalizedPayload),
  });

  const data = await parseJsonSafe(res);

  return {
    ok: res.ok,
    status: res.status,
    data,
  };
}

export async function uploadProfileImageFile(
  file: File,
  kind: "profile" | "cover"
) {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("kind", kind);

  const res = await fetch(cleanUrl("/api/profile/upload"), {
    method: "POST",
    headers: buildAuthHeaders(),
    credentials: "include",
    body: formData,
  });

  const data = await parseJsonSafe(res);

  return {
    ok: res.ok,
    status: res.status,
    data,
  };
}