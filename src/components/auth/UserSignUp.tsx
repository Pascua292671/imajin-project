"use client";

import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
/* import type { SubmitHandler } from "react-hookform"; */

type Role = "customer" | "artist" | "sessionist" | "organizer";

/* =========================================================
   ✅ EMAIL ALLOWLIST (edit this anytime)
========================================================= */
const ALLOWED_EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "yahoo.com.ph",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
] as const;

function getEmailDomain(email: string) {
  const at = email.lastIndexOf("@");
  if (at === -1) return "";
  return email.slice(at + 1).toLowerCase().trim();
}

function isAllowedEmail(email: string) {
  const domain = getEmailDomain(email);
  return ALLOWED_EMAIL_DOMAINS.includes(domain as any);
}

/* =========================================================
   ✅ USERNAME HELPERS
========================================================= */
function normalizeUsername(u: string) {
  return String(u || "").trim().toLowerCase();
}

// creates suggestions like: acepascua20, acepascua21, acepascua033, acepascua_20
function generateUsernameSuggestions(base: string, count = 6) {
  const clean = normalizeUsername(base).replace(/[^a-z0-9._-]/g, "");
  if (!clean) return [];
  const year = new Date().getFullYear().toString().slice(-2);

  const candidates = new Set<string>();
  candidates.add(clean);
  candidates.add(`${clean}${year}`);
  candidates.add(`${clean}${year}${year}`.slice(0, clean.length + 4));

  for (let i = 0; candidates.size < count && i < 50; i++) {
    const n = Math.floor(10 + Math.random() * 90); // 10-99
    candidates.add(`${clean}${n}`);
    candidates.add(`${clean}_${n}`);
    candidates.add(`${clean}${String(n).padStart(3, "0")}`); // 3-digit
  }

  return Array.from(candidates).slice(0, count);
}

const formSchema = z
  .object({
    role: z.enum(["customer", "artist", "sessionist", "organizer"]),
    email: z
      .string()
      .email("Invalid email")
      .refine((v) => isAllowedEmail(v), {
        message: `Email domain not allowed. Use: ${ALLOWED_EMAIL_DOMAINS.join(", ")}`,
      }),

    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm password is required"),

    phoneNumber: z.string().min(2, "Contact number is required"),
    address: z.string().min(3, "Address is required"),
    age: z.string().min(1, "Age is required"),
    birth_date: z.coerce.date(),

    // Role-based fields
    name: z.string().optional(),
    username: z.string().optional(),

    full_name: z.string().optional(),
    stage_name: z.string().optional(),
    bio: z.string().optional(),
    organization_rep: z.string().optional(),

    agreeToTerms: z.boolean().refine((v) => v === true, "You must agree to terms"),
  })
  .superRefine((data, ctx) => {
    if (!(data.birth_date instanceof Date) || isNaN(data.birth_date.getTime())) {
      ctx.addIssue({
        code: "custom",
        path: ["birth_date"],
        message: "Birthday is required",
      });
    }

    const ageNum = Number(data.age);
    if (!Number.isFinite(ageNum) || ageNum <= 2) {
      ctx.addIssue({
        code: "custom",
        path: ["age"],
        message: "Age must be a valid number",
      });
    }

    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }

    if (data.role === "customer") {
      if (!data.name?.trim()) {
        ctx.addIssue({ code: "custom", path: ["name"], message: "Name is required" });
      }
      if (!data.username?.trim()) {
        ctx.addIssue({ code: "custom", path: ["username"], message: "Username is required" });
      }
    }

    if (data.role === "artist" || data.role === "sessionist") {
      if (!data.full_name?.trim()) {
        ctx.addIssue({ code: "custom", path: ["full_name"], message: "Full name is required" });
      }
      if (!data.stage_name?.trim()) {
        ctx.addIssue({ code: "custom", path: ["stage_name"], message: "Stage name is required" });
      }
    }

    if (data.role === "organizer") {
      if (!data.organization_rep?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["organization_rep"],
          message: "Organization representative is required",
        });
      }
    }
  });

type UserSignUpForm = z.infer<typeof formSchema>;

type ApiOk = { message: string; requiresOtp?: boolean; email?: string };
type ApiErr = { message: string };

type UsernameCheckOk =
  | { available: true }
  | { available: false; suggestions?: string[]; message?: string };

export default function UserSignUp() {
  const [loading, setLoading] = useState(false);
  const [serverMsg, setServerMsg] = useState<string | null>(null);

  // ✅ username UX state
  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "error"
  >("idle");
  const [usernameHint, setUsernameHint] = useState<string | null>(null);
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([]);

  // ✅ password show/hide
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const form = useForm<UserSignUpForm>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      role: "customer",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      address: "",
      age: "",
      birth_date: undefined,

      name: "",
      username: "",
      full_name: "",
      stage_name: "",
      organization_rep: "",
      agreeToTerms: false,
    },
    mode: "onChange",
  });

  const role = form.watch("role");
  const usernameWatch = form.watch("username") || "";

  const endpoint = useMemo(() => "http://localhost:5000/api/auth/register", []);
  const API_BASE = useMemo(() => "http://localhost:5000", []);

  /* =========================================================
     ✅ Username availability check (debounced)
     You need to create endpoint:
       GET /api/auth/username-available?username=...
     Return:
       { available: true } OR { available: false, suggestions: [...] }
  ========================================================= */
  useEffect(() => {
    if (role !== "customer") {
      setUsernameStatus("idle");
      setUsernameHint(null);
      setUsernameSuggestions([]);
      return;
    }

    const raw = usernameWatch.trim();
    if (!raw) {
      setUsernameStatus("idle");
      setUsernameHint(null);
      setUsernameSuggestions([]);
      return;
    }

    // quick client-side format validation (match backend regex)
    if (!/^[a-zA-Z0-9._-]{3,50}$/.test(raw)) {
      setUsernameStatus("error");
      setUsernameHint("Invalid username. Use 3-50 chars: letters, numbers, dot, underscore, dash.");
      setUsernameSuggestions([]);
      return;
    }

    setUsernameStatus("checking");
    setUsernameHint("Checking availability...");
    setUsernameSuggestions([]);

    const t = setTimeout(async () => {
      try {
        const res = await axios.get<UsernameCheckOk>(
          `${API_BASE}/api/auth/username-available`,
          { params: { username: raw } }
        );

        if (res.data.available) {
          setUsernameStatus("available");
          setUsernameHint("✅ Username is available");
          setUsernameSuggestions([]);
        } else {
          setUsernameStatus("taken");
          setUsernameHint("❌ Username already exists");
          const localSug = res.data.suggestions?.length
            ? res.data.suggestions
            : generateUsernameSuggestions(raw, 6);
          setUsernameSuggestions(localSug);
        }
      } catch (e: any) {
        // fallback: local suggestions only
        setUsernameStatus("error");
        setUsernameHint("Could not check right now. You can still try suggestions below.");
        setUsernameSuggestions(generateUsernameSuggestions(raw, 6));
      }
    }, 450); // debounce 450ms

    return () => clearTimeout(t);
  }, [usernameWatch, role, API_BASE]);

  async function onSubmit(values: UserSignUpForm) {
    setServerMsg(null);
    setLoading(true);

    try {
      const base = {
        email: values.email,
        password: values.password,
        contactNum: values.phoneNumber,
        address: values.address,
        age: Number(values.age),
        birth_date: format(values.birth_date, "yyyy-MM-dd"),
      };

      let payload: any = { role: values.role, ...base };

      if (values.role === "customer") {
        payload = { ...payload, name: values.name, username: values.username };
      } else if (values.role === "artist" || values.role === "sessionist") {
        payload = { ...payload, full_name: values.full_name, stage_name: values.stage_name };
      } else if (values.role === "organizer") {
        payload = { ...payload, organization_rep: values.organization_rep };
      }

      const res = await axios.post<ApiOk>(endpoint, payload, {
        headers: { "Content-Type": "application/json" },
      });

      setServerMsg(res.data.message || "Registered successfully");
      form.reset({ ...form.getValues(), password: "", confirmPassword: "", agreeToTerms: false });
      setShowPass(false);
      setShowConfirm(false);
      setUsernameStatus("idle");
      setUsernameHint(null);
      setUsernameSuggestions([]);
    } catch (err: any) {
      const msg: string =
        err?.response?.data?.message ||
        (err?.response?.data as ApiErr)?.message ||
        err?.message ||
        "Sign up failed";
      setServerMsg(msg);

      // if backend says username exists, show local suggestions quickly
      if (String(msg).toLowerCase().includes("username")) {
        const raw = (values.username || "").trim();
        if (raw) setUsernameSuggestions(generateUsernameSuggestions(raw, 6));
      }
    } finally {
      setLoading(false);
    }
  }

  const errors = form.formState.errors;

  return (
    <div className="w-full max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Create Account</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Choose a role then complete the form.
      </p>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        {/* Role */}
        <div className="space-y-1">
          <label className="text-sm font-medium">Role</label>
          <select className="w-full border rounded-md px-3 py-2" {...form.register("role")}>
            <option value="customer">Customer</option>
            <option value="artist">Artist</option>
            <option value="sessionist">Sessionist</option>
            <option value="organizer">Organizer</option>
          </select>
          {errors.role && <p className="text-sm text-red-500">{String(errors.role.message)}</p>}
        </div>

        {/* Role-based fields */}
        {role === "customer" && (
          <>
            <div className="space-y-1">
              <label className="text-sm font-medium">Name</label>
              <input className="w-full border rounded-md px-3 py-2" {...form.register("name")} />
              {errors.name && <p className="text-sm text-red-500">{String(errors.name.message)}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Username</label>

              <input
                className="w-full border rounded-md px-3 py-2"
                {...form.register("username")}
                autoComplete="off"
              />

              {/* live availability message */}
              {usernameHint && (
                <p
                  className={[
                    "text-sm",
                    usernameStatus === "available"
                      ? "text-green-600"
                      : usernameStatus === "checking"
                      ? "text-muted-foreground"
                      : "text-red-500",
                  ].join(" ")}
                >
                  {usernameHint}
                </p>
              )}

              {errors.username && (
                <p className="text-sm text-red-500">{String(errors.username.message)}</p>
              )}

              {/* suggestions */}
              {role === "customer" && usernameSuggestions.length > 0 && (
                <div className="mt-2 border rounded-md p-3">
                  <p className="text-sm font-medium mb-2">Suggestions</p>
                  <div className="flex flex-wrap gap-2">
                    {usernameSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className="text-xs border rounded-md px-2 py-1 hover:bg-black hover:text-white transition"
                        onClick={() => {
                          form.setValue("username", s, { shouldValidate: true, shouldDirty: true });
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Click a suggestion to auto-fill.
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {(role === "artist" || role === "sessionist") && (
          <>
            <div className="space-y-1">
              <label className="text-sm font-medium">Full Name</label>
              <input className="w-full border rounded-md px-3 py-2" {...form.register("full_name")} />
              {errors.full_name && (
                <p className="text-sm text-red-500">{String(errors.full_name.message)}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Stage Name</label>
              <input className="w-full border rounded-md px-3 py-2" {...form.register("stage_name")} />
              {errors.stage_name && (
                <p className="text-sm text-red-500">{String(errors.stage_name.message)}</p>
              )}
            </div>
          </>
        )}

        {role === "organizer" && (
          <div className="space-y-1">
            <label className="text-sm font-medium">Organization Representative</label>
            <input
              className="w-full border rounded-md px-3 py-2"
              {...form.register("organization_rep")}
            />
            {errors.organization_rep && (
              <p className="text-sm text-red-500">{String(errors.organization_rep.message)}</p>
            )}
          </div>
        )}

        {/* Common fields */}
        <div className="space-y-1">
          <label className="text-sm font-medium">Email</label>
          <input className="w-full border rounded-md px-3 py-2" type="email" {...form.register("email")} />
          <p className="text-xs text-muted-foreground">
            Allowed: {ALLOWED_EMAIL_DOMAINS.join(", ")}
          </p>
          {errors.email && <p className="text-sm text-red-500">{String(errors.email.message)}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Contact Number</label>
          <input className="w-full border rounded-md px-3 py-2" {...form.register("phoneNumber")} />
          {errors.phoneNumber && (
            <p className="text-sm text-red-500">{String(errors.phoneNumber.message)}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Address</label>
          <input className="w-full border rounded-md px-3 py-2" {...form.register("address")} />
          {errors.address && (
            <p className="text-sm text-red-500">{String(errors.address.message)}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Age</label>
          <input className="w-full border rounded-md px-3 py-2" {...form.register("age")} />
          {errors.age && <p className="text-sm text-red-500">{String(errors.age.message)}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="birth_date" className="text-sm font-medium">
            Birthday
          </label>

          <Controller
            control={form.control}
            name="birth_date"
            render={({ field }) => (
              <input
                id="birth_date"
                className="w-full border rounded-md px-3 py-2"
                type="date"
                value={
                  field.value instanceof Date && !isNaN(field.value.getTime())
                    ? field.value.toISOString().slice(0, 10)
                    : ""
                }
                onChange={(e) => {
                  const v = e.target.value;
                  field.onChange(v ? new Date(v + "T00:00:00") : undefined);
                }}
              />
            )}
          />

          {errors.birth_date && (
            <p className="text-sm text-red-500">{String(errors.birth_date.message)}</p>
          )}
        </div>

        {/* Passwords (same design layout, but add eye toggle) */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Password</label>
            <div className="relative">
              <input
                className="w-full border rounded-md px-3 py-2 pr-10"
                type={showPass ? "text" : "password"}
                {...form.register("password")}
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs border rounded px-2 py-1"
                onClick={() => setShowPass((v) => !v)}
              >
                {showPass ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm text-red-500">{String(errors.password.message)}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Confirm Password</label>
            <div className="relative">
              <input
                className="w-full border rounded-md px-3 py-2 pr-10"
                type={showConfirm ? "text" : "password"}
                {...form.register("confirmPassword")}
              />
              <button
                type="button"
                aria-label="Toggle confirm password visibility"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs border rounded px-2 py-1"
                onClick={() => setShowConfirm((v) => !v)}
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-sm text-red-500">{String(errors.confirmPassword.message)}</p>
            )}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.watch("agreeToTerms")}
            onChange={(e) => form.setValue("agreeToTerms", e.target.checked, { shouldValidate: true })}
          />
          I agree to the terms
        </label>
        {errors.agreeToTerms && (
          <p className="text-sm text-red-500">{String(errors.agreeToTerms.message)}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md px-4 py-2 border bg-black text-white disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create account"}
        </button>

        {serverMsg && <div className="text-sm border rounded-md p-3">{serverMsg}</div>}
      </form>
    </div>
  );
}