import { NextRequest, NextResponse } from "next/server";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export async function GET(req: NextRequest) {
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

    let data: any = null;
    try {
      data = await upstream.json();
    } catch {
      data = null;
    }

    if (!upstream.ok) {
      return NextResponse.json(
        { message: data?.message || "Failed to fetch events" },
        { status: upstream.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}