import { NextResponse } from "next/server";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export async function GET(req: Request) {
  try {
    const cookie = req.headers.get("cookie") ?? "";

    const upstream = await fetch(
      `${API_BASE.replace(/\/+$/, "")}/api/events/published`,
      {
        method: "GET",
        headers: {
          cookie,
        },
        cache: "no-store",
      }
    );

    const data = await upstream.json().catch(() => null);

    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { message: "Failed to fetch published events" },
      { status: 500 }
    );
  }
}