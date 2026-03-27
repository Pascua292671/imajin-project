"use client";

import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must include at least 1 uppercase letter")
  .regex(/[a-z]/, "Password must include at least 1 lowercase letter")
  .regex(/[0-9]/, "Password must include at least 1 number")
  .regex(/[^A-Za-z0-9]/, "Password must include at least 1 special character");

export default function ForgotPassword() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function requestOtp() {
    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/auth/forgot-password/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.message || "Failed to send reset OTP");
        return;
      }

      toast.success(data?.message || "OTP sent");
      setStep(2);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/auth/forgot-password/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.message || "Invalid OTP");
        return;
      }

      toast.success(data?.message || "OTP verified");
      setStep(3);
    } finally {
      setLoading(false);
    }
  }

  async function submitReset() {
    try {
      setLoading(true);

      passwordSchema.parse(newPassword);

      const res = await fetch(`${API_BASE}/api/auth/forgot-password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email,
          code,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.message || "Failed to reset password");
        return;
      }

      toast.success(data?.message || "Password reset successful");
      window.location.href = "/login";
    } catch (err: any) {
      toast.error(err?.message || "Invalid password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#0b0b12] p-6 text-white shadow-xl">
      <div>
        <h1 className="text-2xl font-semibold">Forgot Password</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Reset your account password using email OTP.
        </p>
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <Input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <Button className="w-full" onClick={requestOtp} disabled={loading}>
            {loading ? "Sending..." : "Send OTP"}
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <Input
            placeholder="6-digit OTP"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
          />
          <Button className="w-full" onClick={verifyOtp} disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP"}
          </Button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <Input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
          />
          <Input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />

          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-zinc-300">
            Password must have at least 8 characters, 1 uppercase, 1 lowercase,
            1 number, and 1 special character.
          </div>

          <Button className="w-full" onClick={submitReset} disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </Button>
        </div>
      )}
    </div>
  );
}