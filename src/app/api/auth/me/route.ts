import { NextRequest, NextResponse } from "next/server";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const upstream = await fetch(
      `${API_BASE.replace(/\/+$/, "")}/api/auth/me`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    let data: unknown = null;

    try {
      data = await upstream.json();
    } catch {
      data = { message: "Invalid backend response" };
    }

    return NextResponse.json(data, {
      status: upstream.status,
    });
  } catch (error) {
    console.error("AUTH ME ROUTE ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}