import { NextRequest, NextResponse } from "next/server";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const upstream = await fetch(
      `${API_BASE.replace(/\/+$/, "")}/api/auth/otp/verify`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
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
        data ?? { message: "OTP verification failed" },
        { status: upstream.status }
      );
    }

    const token = data?.accessToken ?? data?.token ?? null;

    const response = NextResponse.json(
      {
        message: data?.message ?? "OTP verified",
        user: data?.user ?? null,
      },
      { status: upstream.status }
    );

    if (token) {
      response.cookies.set("accessToken", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      });
    }

    return response;
  } catch (error) {
    console.error("VERIFY ROUTE ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}