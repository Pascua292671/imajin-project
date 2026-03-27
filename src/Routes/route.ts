import { NextResponse } from "next/server";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export async function POST(req: Request) {
  const body = await req.json();

  const res = await fetch(`${API_BASE.replace(/\/+$/, "")}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    // IMPORTANT: allow backend set-cookie to pass through
    credentials: "include",
  });

  const data = await res.json().catch(() => null);

  const next = NextResponse.json(data, { status: res.status });

  // forward Set-Cookie header(s) from backend to browser
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) next.headers.set("set-cookie", setCookie);

  return next;
}