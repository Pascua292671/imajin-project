"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { toast } from "sonner";

type Role = "customer" | "artist" | "sessionist" | "organizer";

type Props = {
  role: Role;
  title: string;
  subtitle?: string;
};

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

const signupSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    middleName: z.string().optional(),
    lastName: z.string().min(1, "Last name is required"),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(50, "Username must be at most 50 characters")
      .regex(
        /^[a-zA-Z0-9._-]+$/,
        "Username may only contain letters, numbers, dot, underscore, and dash"
      ),
    email: z.string().email("Invalid email address"),
    phone_no: z
      .string()
      .min(10, "Phone number is required")
      .max(15, "Phone number is too long"),
    address: z.string().min(3, "Address is required"),
    birthday: z.string().min(1, "Birth date is required"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm password is required"),
    agreeToTerms: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }

    if (!data.agreeToTerms) {
      ctx.addIssue({
        code: "custom",
        path: ["agreeToTerms"],
        message: "You must agree to the terms and conditions",
      });
    }
  });

function buildFullName(firstName: string, middleName: string, lastName: string) {
  return [firstName.trim(), middleName.trim(), lastName.trim()]
    .filter(Boolean)
    .join(" ")
    .trim();
}

function calculateAgeFromBirthday(birthday: string): number {
  const birthDate = new Date(birthday);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
}

function passwordChecks(password: string) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export default function RoleSignupForm({ role, title, subtitle }: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [usernameMessage, setUsernameMessage] = useState("");

  const [otpOpen, setOtpOpen] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");

  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    username: "",
    email: "",
    phone_no: "",
    address: "",
    birthday: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const checks = useMemo(() => passwordChecks(form.password), [form.password]);

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  async function checkUsername() {
    const username = form.username.trim().toLowerCase();

    if (!username) {
      setUsernameAvailable(null);
      setUsernameMessage("");
      return;
    }

    setCheckingUsername(true);

    try {
      const res = await fetch(
        `${API_BASE}/api/auth/username-available?username=${encodeURIComponent(
          username
        )}`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setUsernameAvailable(false);
        setUsernameMessage(data?.message || "Unable to validate username");
        return;
      }

      setUsernameAvailable(Boolean(data?.available));
      setUsernameMessage(
        data?.available ? "Username is available" : data?.message || "Username is not available"
      );
    } catch {
      setUsernameAvailable(false);
      setUsernameMessage("Unable to validate username");
    } finally {
      setCheckingUsername(false);
    }
  }

  function validateForm() {
    const parsed = signupSchema.safeParse(form);

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return false;
    }

    if (usernameAvailable === false) {
      setErrors((prev) => ({
        ...prev,
        username: usernameMessage || "Username is not available",
      }));
      return false;
    }

    return true;
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const fullName = buildFullName(
        form.firstName,
        form.middleName,
        form.lastName
      );

      const age = form.birthday ? calculateAgeFromBirthday(form.birthday) : undefined;

      const payload: Record<string, unknown> = {
        role,
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone_no: form.phone_no.trim(),
        address: form.address.trim(),
        birthday: form.birthday,
        Birthday: form.birthday,
        age,
      };

      if (role === "customer") {
        payload.name = fullName;
      } else if (role === "artist" || role === "sessionist") {
        payload.full_name = fullName;
      } else if (role === "organizer") {
        payload.organization_rep = fullName;
      }

      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.message || "Signup failed");
        return;
      }

      setOtpEmail(data?.email || form.email.trim().toLowerCase());
      setOtpOpen(true);
      toast.success(data?.message || "Account created. OTP sent to your email.");
    } catch (error) {
      console.error("Signup error:", error);
      toast.error("Signup failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp() {
    if (otpCode.trim().length !== 6) {
      toast.error("Please enter the 6-digit OTP");
      return;
    }

    setOtpLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/otp/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: otpEmail,
          code: otpCode.trim(),
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.message || "OTP verification failed");
        return;
      }

      toast.success(data?.message || "OTP verified successfully");
      setOtpOpen(false);
      router.replace("/login");
    } catch (error) {
      console.error("OTP verify error:", error);
      toast.error("OTP verification failed");
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleResendOtp() {
    try {
      const res = await fetch(`${API_BASE}/api/auth/otp/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: otpEmail,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.message || "Failed to resend OTP");
        return;
      }

      toast.success(data?.message || "OTP resent");
    } catch (error) {
      console.error("Resend OTP error:", error);
      toast.error("Failed to resend OTP");
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0c0c14] p-6 text-white shadow-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-zinc-400">
          {subtitle || "Create your account to continue."}
        </p>
      </div>

      <form onSubmit={handleSignup} autoComplete="off" className="space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm text-zinc-300">First name</label>
            <input
              className="h-11 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
              value={form.firstName}
              onChange={(e) => setField("firstName", e.target.value)}
            />
            {errors.firstName && (
              <p className="mt-1 text-xs text-red-400">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Middle name <span className="text-zinc-500">(optional)</span>
            </label>
            <input
              className="h-11 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
              value={form.middleName}
              onChange={(e) => setField("middleName", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">Last name</label>
            <input
              className="h-11 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
              value={form.lastName}
              onChange={(e) => setField("lastName", e.target.value)}
            />
            {errors.lastName && (
              <p className="mt-1 text-xs text-red-400">{errors.lastName}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-zinc-300">Username</label>
            <div className="flex gap-2">
              <input
                className="h-11 flex-1 rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
                value={form.username}
                onChange={(e) => {
                  setField("username", e.target.value);
                  setUsernameAvailable(null);
                  setUsernameMessage("");
                }}
                onBlur={checkUsername}
                autoCapitalize="none"
                autoCorrect="off"
              />
              <button
                type="button"
                onClick={checkUsername}
                className="rounded-xl border border-violet-500/30 bg-violet-600/20 px-4 text-sm hover:bg-violet-600/30"
              >
                {checkingUsername ? "Checking..." : "Check"}
              </button>
            </div>

            {usernameMessage && (
              <p
                className={`mt-1 text-xs ${
                  usernameAvailable ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {usernameMessage}
              </p>
            )}

            {errors.username && (
              <p className="mt-1 text-xs text-red-400">{errors.username}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">Email</label>
            <input
              type="email"
              className="h-11 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              autoComplete="email"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">{errors.email}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-zinc-300">Phone number</label>
            <input
              className="h-11 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
              value={form.phone_no}
              onChange={(e) => setField("phone_no", e.target.value)}
              inputMode="tel"
            />
            {errors.phone_no && (
              <p className="mt-1 text-xs text-red-400">{errors.phone_no}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">Birth date</label>
            <input
              type="date"
              className="h-11 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
              value={form.birthday}
              onChange={(e) => setField("birthday", e.target.value)}
            />
            {errors.birthday && (
              <p className="mt-1 text-xs text-red-400">{errors.birthday}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-300">Address</label>
          <textarea
            className="min-h-[96px] w-full rounded-xl border border-white/10 bg-[#12121c] px-3 py-3 outline-none"
            value={form.address}
            onChange={(e) => setField("address", e.target.value)}
          />
          {errors.address && (
            <p className="mt-1 text-xs text-red-400">{errors.address}</p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-zinc-300">Password</label>
            <input
              type="password"
              className="h-11 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
              value={form.password}
              onChange={(e) => setField("password", e.target.value)}
              autoComplete="new-password"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Confirm password
            </label>
            <input
              type="password"
              className="h-11 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 outline-none"
              value={form.confirmPassword}
              onChange={(e) => setField("confirmPassword", e.target.value)}
              autoComplete="new-password"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-400">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
          <p className="mb-2 font-medium text-white">Password requirements</p>
          <ul className="space-y-1">
            <li className={checks.length ? "text-emerald-400" : "text-zinc-400"}>
              • At least 8 characters
            </li>
            <li className={checks.upper ? "text-emerald-400" : "text-zinc-400"}>
              • At least 1 uppercase letter
            </li>
            <li className={checks.lower ? "text-emerald-400" : "text-zinc-400"}>
              • At least 1 lowercase letter
            </li>
            <li className={checks.number ? "text-emerald-400" : "text-zinc-400"}>
              • At least 1 number
            </li>
            <li className={checks.special ? "text-emerald-400" : "text-zinc-400"}>
              • At least 1 special character
            </li>
          </ul>
        </div>

        <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={form.agreeToTerms}
            onChange={(e) => setField("agreeToTerms", e.target.checked)}
            className="mt-1"
          />
          <span>
            I agree to the terms and conditions. I understand that users must
            provide accurate information, including age and identity-related details.
            For age-restricted events, false information may result in denied entry
            without refund.
          </span>
        </label>
        {errors.agreeToTerms && (
          <p className="text-xs text-red-400">{errors.agreeToTerms}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-2xl bg-violet-600 font-medium transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="text-center text-sm text-zinc-400">
          Already have an account?{" "}
          <Link href="/login" className="text-violet-400 hover:text-violet-300">
            Sign in
          </Link>
        </p>
      </form>

      {otpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0c14] p-6 shadow-2xl">
            <h2 className="text-2xl font-semibold text-white">Verify OTP</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Enter the 6-digit OTP sent to <span className="text-white">{otpEmail}</span>
            </p>

            <input
              className="mt-5 h-12 w-full rounded-xl border border-white/10 bg-[#12121c] px-3 text-center text-lg tracking-[0.35em] outline-none"
              value={otpCode}
              onChange={(e) =>
                setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              inputMode="numeric"
              maxLength={6}
            />

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={otpLoading}
                className="flex-1 rounded-2xl bg-violet-600 px-4 py-3 font-medium hover:bg-violet-500 disabled:opacity-60"
              >
                {otpLoading ? "Verifying..." : "Verify OTP"}
              </button>

              <button
                type="button"
                onClick={handleResendOtp}
                className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-zinc-200 hover:bg-white/5"
              >
                Resend
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOtpOpen(false)}
              className="mt-3 w-full rounded-2xl border border-white/10 px-4 py-3 text-sm text-zinc-300 hover:bg-white/5"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}