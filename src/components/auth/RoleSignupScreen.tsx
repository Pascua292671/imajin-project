"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type SubmitHandler, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  CalendarIcon,
  Mail,
  Lock,
  Phone,
  MapPin,
  AtSign,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Sparkles,
  User,
  Building2,
  Briefcase,
} from "lucide-react";

import { register as apiRegister } from "@/lib/signupApi";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type Role = "customer" | "artist" | "sessionist" | "organizer";

type Props = {
  role: Role;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

const ALLOWED_EMAIL_DOMAINS = ["gmail.com"];

function parseMMDDYYYY(value: string): Date | null {
  const s = (value || "").trim();
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (!m) return null;

  const mm = Number(m[1]);
  const dd = Number(m[2]);
  const yyyy = Number(m[3]);

  if (mm < 1 || mm > 12) return null;
  if (dd < 1 || dd > 31) return null;
  if (yyyy < 1900 || yyyy > new Date().getFullYear()) return null;

  const d = new Date(yyyy, mm - 1, dd);
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd)
    return null;

  return d;
}

function formatMMDDYYYY(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = String(d.getFullYear());
  return `${mm}/${dd}/${yyyy}`;
}

function roleToDashboardPath(role?: string) {
  switch ((role || "").toLowerCase()) {
    case "customer":
      return "/dashboard/customer";
    case "artist":
      return "/dashboard/artist";
    case "sessionist":
      return "/dashboard/sessionist";
    case "organizer":
      return "/dashboard/organizer";
    default:
      return "/dashboard";
  }
}

function localSuggestions(raw: string) {
  const base = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, "");
  if (!base) return [];
  const year = new Date().getFullYear();

  return [
    `${base}${Math.floor(10 + Math.random() * 90)}`,
    `${base}_${Math.floor(10 + Math.random() * 90)}`,
    `${base}.${Math.floor(10 + Math.random() * 90)}`,
    `${base}${String(year).slice(2)}`,
    `${base}${Math.floor(100 + Math.random() * 900)}`,
  ].slice(0, 5);
}

async function checkUsername(username: string) {
  const u = username.trim();
  if (!u) return { available: false, suggestions: [] as string[] };

  const res = await fetch(
    `${API_BASE}/api/auth/username-available?username=${encodeURIComponent(u)}`,
    { method: "GET" }
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      available: false,
      suggestions: [] as string[],
      message: data?.message || "Unable to check username",
    };
  }

  return data as {
    available: boolean;
    suggestions?: string[];
    message?: string;
  };
}

async function otpVerify(params: { email: string; code: string }) {
  const res = await fetch(`${API_BASE}/api/auth/otp/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    credentials: "include",
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || "OTP verification failed");
  return data as { message: string; token?: string; user: any };
}

async function otpRequest(params: { email: string }) {
  const res = await fetch(`${API_BASE}/api/auth/otp/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    credentials: "include",
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || "Failed to resend OTP");
  return data as { message: string };
}

function buildFullName(first: string, middle: string, last: string) {
  return [first.trim(), middle.trim(), last.trim()].filter(Boolean).join(" ").trim();
}

function getLeftPanelContent(role: Role) {
  if (role === "artist") {
    return {
      badge: "Create your creator profile",
      title: "Sign up as an Artist",
      description:
        "Publish your profile, get inquiries, and manage bookings with clear status updates from request to confirmation.",
      cards: [
        {
          title: "Profile ready",
          body: "Show your stage identity, contact details, and basic info.",
        },
        {
          title: "Bookings workflow",
          body: "Support inquiries, confirmations, and schedule coordination.",
        },
        {
          title: "Keep it secure",
          body: "Use a strong password. You can update your profile and availability later.",
        },
      ],
      tip: "Choose Artist if you publish a personal portfolio and want direct inquiries.",
    };
  }

  if (role === "sessionist") {
    return {
      badge: "Create your session profile",
      title: "Sign up as a Sessionist",
      description:
        "Accept bookings to perform with other acts, manage schedules, and keep confirmations organized.",
      cards: [
        {
          title: "Session ready",
          body: "Present your identity, contact info, and availability clearly.",
        },
        {
          title: "Booking flow",
          body: "Track requests, confirmations, and upcoming performance schedules.",
        },
        {
          title: "Secure account",
          body: "Use a strong password. You can update your profile and availability later.",
        },
      ],
      tip: "Choose Sessionist if you mainly accept bookings to perform with other acts.",
    };
  }

  if (role === "organizer") {
    return {
      badge: "Create your organizer account",
      title: "Sign up as an Organizer",
      description:
        "Create events, manage ticketing, and coordinate artists — with a secure organizer profile.",
      cards: [
        {
          title: "Publish events",
          body: "List gigs and reach customers fast.",
        },
        {
          title: "Secure access",
          body: "OTP email verification included.",
        },
        {
          title: "Manage better",
          body: "Use a recognizable username for your audience and partners.",
        },
      ],
      tip: "Choose Organizer if you host and manage events on the platform.",
    };
  }

  return {
    badge: "Create your customer account",
    title: "Sign up as a Customer",
    description:
      "Browse events, book tickets, and manage your account with fast registration and secure access.",
    cards: [
      {
        title: "Easy booking",
        body: "Sign up quickly and access available events with one account.",
      },
      {
        title: "Secure login",
        body: "OTP email verification keeps your access protected.",
      },
      {
        title: "Stay updated",
        body: "Track confirmations, schedules, and updates in one place.",
      },
    ],
    tip: "Choose Customer if you mainly browse, book, and attend events.",
  };
}

function getNameLabel(role: Role) {
  return role === "organizer" ? "Organizer representative" : "Name";
}

function getRolePayloadKey(role: Role) {
  if (role === "customer") return "name";
  if (role === "organizer") return "organization_rep";
  return "full_name";
}

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must include at least 1 uppercase letter")
  .regex(/[a-z]/, "Password must include at least 1 lowercase letter")
  .regex(/[0-9]/, "Password must include at least 1 number")
  .regex(/[^A-Za-z0-9]/, "Password must include at least 1 special character");

const schema = z
  .object({
    role: z.enum(["customer", "artist", "sessionist", "organizer"]),
    first_name: z.string().min(1, "First name is required"),
    middle_name: z.string().optional(),
    last_name: z.string().min(1, "Last name is required"),

    username: z
      .string()
      .min(3, "Username is required")
      .regex(
        /^[a-zA-Z0-9._-]{3,50}$/,
        "Invalid username (3-50 chars: letters, numbers, . _ -)"
      ),

    email: z
      .string()
      .email("Invalid email")
      .refine((email) => {
        const domain = (email.split("@")[1] || "").toLowerCase();
        return ALLOWED_EMAIL_DOMAINS.includes(domain);
      }, `Allowed email domains only: ${ALLOWED_EMAIL_DOMAINS.join(", ")}`),

    phone_digits: z
      .string()
      .regex(/^\d{10}$/, "Enter exactly 10 digits (example: 9123456789)"),

    address: z.string().min(3, "Address is required"),

    age: z
      .string()
      .regex(/^\d{1,2}$/, "Age must be 1-2 digits")
      .refine((v) => {
        const n = Number(v);
        return Number.isFinite(n) && n >= 10 && n <= 99;
      }, "Age must be between 10 and 99"),

    birth_date: z
      .preprocess((v) => {
        if (v instanceof Date) return v;
        if (typeof v === "string") {
          const parsed = parseMMDDYYYY(v);
          return parsed ?? undefined;
        }
        return undefined;
      }, z.date())
      .refine((d) => !isNaN(d.getTime()), {
        message: "Birth date is required",
      }),

    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm password is required"),
    agreeToTerms: z.boolean().refine((v) => v === true, "You must agree to terms"),
  })
  .superRefine((d, ctx) => {
    if (d.password !== d.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
  });

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

export default function RoleSignupScreen({ role }: Props) {
  const router = useRouter();
  const left = getLeftPanelContent(role);

  const [loading, setLoading] = useState(false);
  const [serverMsg, setServerMsg] = useState<string | null>(null);

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [unameStatus, setUnameStatus] = useState<
    "idle" | "checking" | "available" | "taken"
  >("idle");
  const [unameMsg, setUnameMsg] = useState<string | null>(null);
  const [unameSuggestions, setUnameSuggestions] = useState<string[]>([]);

  const [otpOpen, setOtpOpen] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMsg, setOtpMsg] = useState<string | null>(null);
  const [resendLoading, setResendLoading] = useState(false);

  const years = useMemo(() => {
    const now = new Date().getFullYear();
    return Array.from({ length: 101 }, (_, i) => now - i);
  }, []);

  const form = useForm<FormInput, any, FormOutput>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      role,
      first_name: "",
      middle_name: "",
      last_name: "",
      username: "",
      email: "",
      phone_digits: "",
      address: "",
      age: "",
      birth_date: "" as any,
      password: "",
      confirmPassword: "",
      agreeToTerms: false,
    },
  });

  const errors = form.formState.errors;
  const usernameValue = form.watch("username");
  const emailValue = form.watch("email");

  useEffect(() => {
    form.setValue("role", role, { shouldValidate: false });
  }, [role, form]);

  useEffect(() => {
    const raw = String(usernameValue || "").trim();
    setUnameMsg(null);

    if (!raw) {
      setUnameStatus("idle");
      setUnameSuggestions([]);
      return;
    }

    if (!/^[a-zA-Z0-9._-]{3,50}$/.test(raw)) {
      setUnameStatus("idle");
      setUnameSuggestions(localSuggestions(raw));
      setUnameMsg("Use 3–50 chars: letters, numbers, dot, underscore, dash.");
      return;
    }

    setUnameStatus("checking");
    setUnameSuggestions(localSuggestions(raw));

    const t = setTimeout(async () => {
      try {
        const r = await checkUsername(raw);

        if (r.available) {
          setUnameStatus("available");
          setUnameMsg("Username is available.");
          setUnameSuggestions([]);
        } else {
          setUnameStatus("taken");
          setUnameMsg(r.message || "Username already exists.");
          setUnameSuggestions(
            (r.suggestions?.length ? r.suggestions : localSuggestions(raw)).slice(0, 5)
          );
        }
      } catch {
        setUnameStatus("idle");
      }
    }, 450);

    return () => clearTimeout(t);
  }, [usernameValue]);

  const emailDomain = (emailValue.split("@")[1] || "").toLowerCase();
  const emailDomainAllowed = !emailValue
    ? true
    : ALLOWED_EMAIL_DOMAINS.includes(emailDomain);

  const onSubmit: SubmitHandler<FormOutput> = async (values) => {
    setServerMsg(null);
    setLoading(true);

    try {
      if (unameStatus === "taken") {
        setServerMsg("Please choose a different username.");
        setLoading(false);
        return;
      }

      const phone_no = `+63${values.phone_digits}`;
      const birth_date_yyyy_mm_dd = format(values.birth_date, "yyyy-MM-dd");
      const fullName = buildFullName(
        values.first_name,
        values.middle_name || "",
        values.last_name
      );

      const payload: Record<string, any> = {
        role,
        username: values.username.trim().toLowerCase(),
        email: values.email.trim().toLowerCase(),
        phone_no,
        address: values.address,
        age: Number(values.age),
        birthday: birth_date_yyyy_mm_dd,
        birth_date: birth_date_yyyy_mm_dd,
        password: values.password,
      };

      payload[getRolePayloadKey(role)] = fullName;

      const res = await apiRegister(payload as any);

      setServerMsg(res.data?.message || "Account created. OTP sent.");

      if (res.data?.requiresOtp) {
        setOtpEmail(values.email.trim().toLowerCase());
        setOtpCode("");
        setOtpMsg(null);
        setOtpOpen(true);
        return;
      }

      router.push("/login");
    } catch (e: any) {
      setServerMsg(
        e?.response?.data?.message || e?.message || "Sign up failed"
      );
    } finally {
      setLoading(false);
    }
  };

  async function handleVerifyOtp() {
    const code = otpCode.trim();
    if (code.length !== 6) {
      setOtpMsg("Please enter the 6-digit OTP.");
      return;
    }

    setOtpLoading(true);
    setOtpMsg(null);

    try {
      const data = await otpVerify({ email: otpEmail, code });

      if (data.token) localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setOtpOpen(false);
      router.push(roleToDashboardPath(data.user?.role));
    } catch (err: any) {
      setOtpMsg(err?.message || "OTP verification failed.");
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleResendOtp() {
    setResendLoading(true);
    setOtpMsg(null);

    try {
      const r = await otpRequest({ email: otpEmail });
      setOtpMsg(r.message || "OTP resent.");
    } catch (err: any) {
      setOtpMsg(err?.message || "Failed to resend OTP.");
    } finally {
      setResendLoading(false);
    }
  }

  const showSuggestionBlock =
    unameStatus === "taken" && unameSuggestions.length > 0;

  return (
    <div className="min-h-screen bg-[#07070b] text-zinc-100">
      <Dialog open={otpOpen} onOpenChange={setOtpOpen}>
        <DialogContent className="border-white/10 bg-[#0b0b12] text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-xl">Verify your email</DialogTitle>
          </DialogHeader>

          <p className="text-sm text-zinc-400">
            We sent a 6-digit OTP to{" "}
            <span className="text-zinc-200">{otpEmail}</span>.
          </p>

          <div className="space-y-2">
            <label className="text-xs text-zinc-400">OTP Code</label>
            <Input
              value={otpCode}
              onChange={(e) =>
                setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="Enter 6-digit code"
              className="border-white/10 bg-white/5 text-zinc-100 placeholder:text-zinc-500"
              inputMode="numeric"
            />
          </div>

          {otpMsg ? <p className="text-sm text-zinc-200">{otpMsg}</p> : null}

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              onClick={handleVerifyOtp}
              disabled={otpLoading}
              className="flex-1 rounded-xl bg-linear-to-r from-indigo-500 to-emerald-400 text-black font-semibold"
            >
              {otpLoading ? "Verifying..." : "Verify"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={handleResendOtp}
              disabled={resendLoading}
              className="rounded-xl border border-white/10 bg-white/5 text-zinc-100 hover:bg-white/10"
            >
              {resendLoading ? "Sending..." : "Resend"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="pointer-events-none fixed inset-0 opacity-60">
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center px-4 py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-start">
          <div className="self-start h-fit overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_30px_120px_-50px_rgba(0,0,0,0.8)] backdrop-blur">
            <div className="p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {left.badge}
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight">
                {left.title}
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-zinc-300">
                {left.description}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-zinc-400">{left.cards[0]?.title}</p>
                  <p className="mt-1 text-sm text-zinc-200">{left.cards[0]?.body}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-zinc-400">{left.cards[1]?.title}</p>
                  <p className="mt-1 text-sm text-zinc-200">{left.cards[1]?.body}</p>
                </div>

                <div className="sm:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-zinc-400">{left.cards[2]?.title}</p>
                  <p className="mt-1 text-sm text-zinc-200">{left.cards[2]?.body}</p>
                </div>

                <div className="sm:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-zinc-400">Tip</p>
                  <p className="mt-1 text-sm text-zinc-200">{left.tip}</p>
                </div>
              </div>

              <div className="mt-8 text-sm text-zinc-400">
                <Link
                  href="/signup"
                  className="underline underline-offset-4 hover:text-zinc-200"
                >
                  Back to role picker
                </Link>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_30px_120px_-50px_rgba(0,0,0,0.8)] backdrop-blur">
            <div className="p-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-semibold">Create your account</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Fill out the details below to set up your profile.
                  </p>
                </div>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-200 hover:bg-white/10"
                >
                  Login
                </Link>
              </div>

              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-8 space-y-5"
                autoComplete="off"
              >
                <div className="space-y-2">
                  <label className="text-xs text-zinc-400">{getNameLabel(role)}</label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <FieldShell icon={role === "organizer" ? <Building2 className="h-4 w-4" /> : <User className="h-4 w-4" />}>
                      <input
                        className="w-full bg-transparent outline-none placeholder:text-zinc-500"
                        placeholder="First name"
                        {...form.register("first_name")}
                      />
                    </FieldShell>

                    <FieldShell icon={role === "organizer" ? <Briefcase className="h-4 w-4" /> : <User className="h-4 w-4" />}>
                      <input
                        className="w-full bg-transparent outline-none placeholder:text-zinc-500"
                        placeholder="Middle (optional)"
                        {...form.register("middle_name")}
                      />
                    </FieldShell>

                    <FieldShell icon={role === "organizer" ? <Building2 className="h-4 w-4" /> : <User className="h-4 w-4" />}>
                      <input
                        className="w-full bg-transparent outline-none placeholder:text-zinc-500"
                        placeholder="Last name"
                        {...form.register("last_name")}
                      />
                    </FieldShell>
                  </div>

                  {errors.first_name ? (
                    <p className="text-xs text-red-400">{String(errors.first_name.message)}</p>
                  ) : errors.last_name ? (
                    <p className="text-xs text-red-400">{String(errors.last_name.message)}</p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-zinc-400">Username</label>

                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <div className="text-zinc-400">
                      <AtSign className="h-4 w-4" />
                    </div>

                    <input
                      className="w-full bg-transparent outline-none placeholder:text-zinc-500"
                      placeholder="yourhandle"
                      {...form.register("username")}
                      onChange={(e) => {
                        const v = e.target.value;
                        form.setValue("username", v, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                      }}
                      autoCapitalize="none"
                      autoCorrect="off"
                    />

                    {unameStatus === "checking" ? (
                      <Sparkles className="h-4 w-4 animate-pulse text-zinc-400" />
                    ) : unameStatus === "available" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : unameStatus === "taken" ? (
                      <XCircle className="h-4 w-4 text-red-400" />
                    ) : null}
                  </div>

                  {errors.username ? (
                    <p className="text-xs text-red-400">{String(errors.username.message)}</p>
                  ) : unameMsg ? (
                    <p
                      className={`text-xs ${
                        unameStatus === "available"
                          ? "text-emerald-300"
                          : unameStatus === "taken"
                          ? "text-red-300"
                          : "text-zinc-400"
                      }`}
                    >
                      {unameMsg}
                    </p>
                  ) : null}

                  {showSuggestionBlock ? (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                      <p className="mb-2 text-xs text-zinc-400">Try one of these:</p>
                      <div className="flex flex-wrap gap-2">
                        {unameSuggestions.map((s) => (
                          <button
                            type="button"
                            key={s}
                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-200 hover:bg-white/10"
                            onClick={() => {
                              form.setValue("username", s, {
                                shouldValidate: true,
                                shouldDirty: true,
                              });
                            }}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-zinc-400">Email</label>
                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <div className="text-zinc-400">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      className="w-full bg-transparent outline-none placeholder:text-zinc-500"
                      placeholder="you@email.com"
                      type="email"
                      {...form.register("email")}
                      autoComplete="email"
                    />
                  </div>

                  {errors.email ? (
                    <p className="text-xs text-red-400">{String(errors.email.message)}</p>
                  ) : !emailDomainAllowed ? (
                    <p className="text-xs text-red-300">
                      Allowed domains: {ALLOWED_EMAIL_DOMAINS.join(", ")}
                    </p>
                  ) : (
                    <p className="text-[11px] text-zinc-500">
                      Accepted: {ALLOWED_EMAIL_DOMAINS.join(", ")}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-zinc-400">Contact Number</label>
                  <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <Phone className="h-4 w-4 text-zinc-400" />
                    <span className="select-none text-sm text-zinc-300">+63</span>
                    <input
                      inputMode="numeric"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-500"
                      placeholder="9123456789"
                      {...form.register("phone_digits")}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                        form.setValue("phone_digits", digitsOnly, {
                          shouldValidate: true,
                        });
                      }}
                    />
                  </div>
                  {errors.phone_digits && (
                    <p className="text-xs text-red-400">
                      {String(errors.phone_digits.message)}
                    </p>
                  )}
                </div>

                <Field
                  label="Address"
                  error={errors.address?.message as string | undefined}
                  icon={<MapPin className="h-4 w-4" />}
                >
                  <input
                    className="w-full bg-transparent outline-none placeholder:text-zinc-500"
                    placeholder="City, Province"
                    {...form.register("address")}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs text-zinc-400">Age</label>
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <input
                        inputMode="numeric"
                        className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-500"
                        placeholder="18"
                        {...form.register("age")}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, "").slice(0, 2);
                          form.setValue("age", v, { shouldValidate: true });
                        }}
                      />
                    </div>
                    {errors.age && (
                      <p className="text-xs text-red-400">{String(errors.age.message)}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-zinc-400">Birthday</label>

                    <Controller
                      control={form.control}
                      name="birth_date"
                      render={({ field }) => {
                        const currentDate =
                          field.value instanceof Date
                            ? field.value
                            : typeof field.value === "string"
                            ? parseMMDDYYYY(field.value)
                            : null;

                        const currentYear = (currentDate ?? new Date()).getFullYear();
                        const currentMonth = (currentDate ?? new Date()).getMonth();

                        const commitTypedDate = (raw: string) => {
                          const parsed = parseMMDDYYYY(raw);
                          if (parsed) field.onChange(parsed);
                          else field.onChange(raw);
                        };

                        return (
                          <Popover>
                            <PopoverTrigger asChild>
                              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                                <input
                                  className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-500"
                                  placeholder="MM/DD/YYYY"
                                  value={
                                    field.value instanceof Date
                                      ? formatMMDDYYYY(field.value)
                                      : (field.value as any) || ""
                                  }
                                  onChange={(e) => commitTypedDate(e.target.value)}
                                  onBlur={() => {
                                    if (typeof field.value === "string") {
                                      const parsed = parseMMDDYYYY(field.value);
                                      if (parsed) field.onChange(parsed);
                                    }
                                  }}
                                />
                                <CalendarIcon className="h-4 w-4 text-zinc-400" />
                              </div>
                            </PopoverTrigger>

                            <PopoverContent className="w-85 border-white/10 bg-[#0b0b12] p-3 text-zinc-100">
                              <div className="mb-3 grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <p className="text-xs text-zinc-400">Year</p>
                                  <Select
                                    value={String(currentYear)}
                                    onValueChange={(v) => {
                                      const y = Number(v);
                                      const base = currentDate ?? new Date();
                                      const day = Math.min(base.getDate(), 28);
                                      field.onChange(new Date(y, base.getMonth(), day));
                                    }}
                                  >
                                    <SelectTrigger className="h-10 rounded-xl border-white/10 bg-white/5 text-white">
                                      <SelectValue placeholder="Year" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-64 border-white/10 bg-[#0b0b12] text-white">
                                      {years.map((y) => (
                                        <SelectItem
                                          key={y}
                                          value={String(y)}
                                          className="text-white focus:bg-white/10 focus:text-white"
                                        >
                                          {y}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div className="space-y-1">
                                  <p className="text-xs text-zinc-400">Month</p>
                                  <Select
                                    value={String(currentMonth)}
                                    onValueChange={(v) => {
                                      const m = Number(v);
                                      const base = currentDate ?? new Date();
                                      const day = Math.min(base.getDate(), 28);
                                      field.onChange(new Date(base.getFullYear(), m, day));
                                    }}
                                  >
                                    <SelectTrigger className="h-10 rounded-xl border-white/10 bg-white/5 text-white">
                                      <SelectValue placeholder="Month" />
                                    </SelectTrigger>
                                    <SelectContent className="border-white/10 bg-[#0b0b12] text-white">
                                      {[
                                        "Jan","Feb","Mar","Apr","May","Jun",
                                        "Jul","Aug","Sep","Oct","Nov","Dec",
                                      ].map((m, idx) => (
                                        <SelectItem
                                          key={m}
                                          value={String(idx)}
                                          className="text-white focus:bg-white/10 focus:text-white"
                                        >
                                          {m}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>

                              <Calendar
                                mode="single"
                                selected={currentDate ?? undefined}
                                onSelect={(d) => d && field.onChange(d)}
                                defaultMonth={currentDate ?? new Date()}
                                initialFocus
                              />

                              {errors.birth_date && (
                                <p className="mt-2 text-xs text-red-400">
                                  {String(errors.birth_date.message)}
                                </p>
                              )}
                            </PopoverContent>
                          </Popover>
                        );
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs text-zinc-400">Password</label>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <div className="text-zinc-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        className="w-full bg-transparent outline-none placeholder:text-zinc-500"
                        placeholder="Create a password"
                        type={showPass ? "text" : "password"}
                        {...form.register("password")}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        className="text-zinc-400 hover:text-zinc-200"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? "Hide password" : "Show password"}
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password ? (
                      <p className="text-xs text-red-400">{String(errors.password.message)}</p>
                    ) : (
                      <p className="text-[11px] text-zinc-500">
                        8+ chars, uppercase, lowercase, number, special character
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-zinc-400">Confirm</label>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <div className="text-zinc-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        className="w-full bg-transparent outline-none placeholder:text-zinc-500"
                        placeholder="Confirm password"
                        type={showConfirm ? "text" : "password"}
                        {...form.register("confirmPassword")}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        className="text-zinc-400 hover:text-zinc-200"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.confirmPassword ? (
                      <p className="text-xs text-red-400">
                        {String(errors.confirmPassword.message)}
                      </p>
                    ) : null}
                  </div>
                </div>

                <label className="flex items-center gap-3 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-white/20 bg-white/10"
                    checked={!!form.watch("agreeToTerms")}
                    onChange={(e) =>
                      form.setValue("agreeToTerms", e.target.checked, {
                        shouldValidate: true,
                      })
                    }
                  />
                  I agree to the{" "}
                  <span className="underline underline-offset-4">terms</span>.
                </label>

                {errors.agreeToTerms && (
                  <p className="text-xs text-red-400">
                    {String(errors.agreeToTerms.message)}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-2xl bg-linear-to-r from-indigo-500 to-emerald-400 text-black font-semibold hover:opacity-95"
                >
                  {loading ? "Creating..." : "Create account"}
                </Button>

                <div className="text-center text-sm text-zinc-400">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="text-zinc-200 underline underline-offset-4"
                  >
                    Sign in
                  </Link>
                </div>

                {serverMsg && (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-zinc-200">
                    {serverMsg}
                  </div>
                )}

                <p className="pt-2 text-xs text-zinc-500">
                  By continuing, you confirm the information provided is accurate.
                  You can edit your profile after signup.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>

      <footer className="relative mx-auto max-w-6xl px-4 pb-8 text-xs text-zinc-500">
        <div className="flex items-center justify-between">
          <span>© 2026 Imajin</span>
          <div className="flex gap-4">
            <span className="hover:text-zinc-300">Privacy</span>
            <span className="hover:text-zinc-300">Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Field({
  label,
  error,
  icon,
  children,
}: {
  label: string;
  error?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs text-zinc-400">{label}</label>
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <div className="text-zinc-400">{icon}</div>
        {children}
      </div>
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}

function FieldShell({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="text-zinc-400">{icon}</div>
      {children}
    </div>
  );
}