import { api } from "./api";

export type UserRole = "customer" | "artist" | "sessionist" | "organizer";

export async function register(payload: any) {
  const res = await api.post("/api/auth/register", payload);
  return res.data as {
    message: string;
    requiresOtp?: boolean;
    email?: string;
  };
}

export async function login(payload: { email: string; password: string }) {
  const res = await api.post("/api/auth/login", payload);
  return res.data as {
    message: string;
    token?: string;
    user?: { id: number; email: string; role: UserRole };
    requiresOtp?: boolean;
    email?: string;
  };
}

export async function requestOtp(email: string) {
  const res = await api.post("/api/auth/otp/request", { email });
  return res.data as { message: string };
}

export async function verifyOtp(payload: { email: string; code: string }) {
  const res = await api.post("/api/auth/otp/verify", payload);
  return res.data as {
    message: string;
    token: string;
    user: { id: number; email: string; role: UserRole };
  };
}