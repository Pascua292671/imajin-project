export type Role = "Customer" | "Artist" | "Sessionist" | "Organizer";

type SignUpPayload =
  | {
      role: "customer";
      name: string;
      username: string;
      email: string;
      password: string;
      contactNum: string;
      address: string;
      age: number;
      birth_date: string; // yyyy-MM-dd
    }
  | {
      role: "Artist" | "Sessionist";
      full_name: string;
      stage_name: string;
      email: string;
      password: string;
      contactNum: string;
      address: string;
      age: number;
      birth_date: string;
    }
  | {
      role: "Organizer";
      organization_rep: string;
      email: string;
      password: string;
      contactNum: string;
      address: string;
      age: number;
      birth_date: string;
    };

type AuthResponse =
  | { status: "success"; message: string; token?: string }
  | { status: "error"; message: string };

const API = process.env.NEXT_PUBLIC_API_URL;

async function safeJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

export async function signUp(data: SignUpPayload): Promise<AuthResponse> {
  try {
    const res = await fetch(`${API}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await safeJson(res);

    if (!res.ok) {
      return { status: "error", message: json?.message || "Sign up failed" };
    }

    return { status: "success", message: json?.message || "Account created" };
  } catch (err: any) {
    return { status: "error", message: err?.message || "Network error" };
  }
}

export async function signIn(data: {
  role: Role;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  try {
    const res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await safeJson(res);

    if (!res.ok) {
      return { status: "error", message: json?.message || "Login failed" };
    }

    // Save token if backend returns it
    if (json?.token) localStorage.setItem("token", json.token);

    return { status: "success", message: json?.message || "Login successful", token: json?.token };
  } catch (err: any) {
    return { status: "error", message: err?.message || "Network error" };
  }
}
