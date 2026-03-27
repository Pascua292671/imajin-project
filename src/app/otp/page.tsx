"use client";

import { useSearchParams, useRouter } from "next/navigation";
import OTPDialog from "@/components/auth/OTPdialog";
import { useState } from "react";

export default function OTPPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const email = searchParams.get("email") || "";
  const [open, setOpen] = useState(true);

  const handleVerify = async (otp: string) => {
    const res = await fetch("/api/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, code: otp }),
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: data?.message || "OTP verification failed",
      };
    }

    const role = data?.user?.role;

    if (role === "artist") {
      router.push("/dashboard/artist");
    } else if (role === "customer") {
      router.push("/dashboard/customer");
    } else if (role === "organizer") {
      router.push("/dashboard/organizer");
    } else if (role === "sessionist") {
      router.push("/dashboard/sessionist");
    } else {
      router.push("/login");
    }

    return { success: true };
  };

  const handleResend = async () => {
    const res = await fetch("/api/request_otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    return {
      success: res.ok,
      message: data?.message,
    };
  };

  return (
    <OTPDialog
      isOpen={open}
      onClose={() => {
        setOpen(false);
        router.push("/login");
      }}
      email={email}
      onVerify={handleVerify}
      onResendOTP={handleResend}
    />
  );
}