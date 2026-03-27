"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Lock, User, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import OTPDialog from "@/components/auth/OTPdialog";
import { AnimatePresence } from "framer-motion";
import { VerificationToast } from "@/components/auth/VerificationToast";

// ============================================================
// API HELPERS
// ============================================================
/* const API_BASE = "";  */
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";
/*   process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";
 */
async function apiPost(path: string, body: any) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  const res = await fetch(`${API_BASE}${cleanPath}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

async function apiMe() {
  const res = await fetch(`${API_BASE}/api/auth/me`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

/* function saveAuth(token: string) {
  try {
    localStorage.setItem("token", token);
  } catch {}
} */

function routeByRole(role?: string) {
  switch (role) {
    case "organizer":
      return "/dashboard/organizer";
    case "artist":
      return "/dashboard/artist";
    case "sessionist":
      return "/dashboard/sessionist";
    default:
      return "/dashboard/customer";
  }
}

// ============================================================
// SCHEMA & TYPES
// ============================================================
const SigninSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username too long")
    .regex(/^[a-zA-Z0-9._-]+$/, "Only letters, numbers, dot, underscore, dash"),
  password: z.string().min(6, "Password must be at least 6 characters").max(60),
});

type SigninFormData = z.infer<typeof SigninSchema>;

// ============================================================
// SAFE STORAGE UTILITIES
// ============================================================
const safeStorage = {
  getItem: (key: string): string | null => {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
  removeItem: (key: string): void => {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};

// ============================================================
// RATE LIMITER HOOK (fix stale closure using functional updates)
// ============================================================
function useRateLimiter(maxAttempts = 5, lockoutMinutes = 5) {
  const STORAGE_KEYS = { attempts: "loginAttempts", lockout: "lockoutEnd" };

  const [attempts, setAttempts] = useState(0);
  const [lockoutEnd, setLockoutEnd] = useState<number | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const storedAttempts =
      Number(safeStorage.getItem(STORAGE_KEYS.attempts)) || 0;
    const storedLockout =
      Number(safeStorage.getItem(STORAGE_KEYS.lockout)) || 0;

    setAttempts(storedAttempts);
    setLockoutEnd(
      storedLockout && storedLockout > Date.now() ? storedLockout : null,
    );
    setIsInitialized(true);
  }, []);

  const increment = useCallback(() => {
    setAttempts((prev) => {
      const next = prev + 1;
      safeStorage.setItem(STORAGE_KEYS.attempts, String(next));

      if (next >= maxAttempts) {
        const lockoutUntil = Date.now() + lockoutMinutes * 60 * 1000;
        setLockoutEnd(lockoutUntil);
        safeStorage.setItem(STORAGE_KEYS.lockout, String(lockoutUntil));
        toast.error(
          `Too many failed attempts. Please wait ${lockoutMinutes} minutes.`,
        );
      }

      return next;
    });
  }, [maxAttempts, lockoutMinutes]);

  const reset = useCallback(() => {
    setAttempts(0);
    setLockoutEnd(null);
    safeStorage.removeItem(STORAGE_KEYS.attempts);
    safeStorage.removeItem(STORAGE_KEYS.lockout);
  }, []);

  const isLocked = !!(lockoutEnd && lockoutEnd > Date.now());
  const remainingMinutes = isLocked
    ? Math.ceil((lockoutEnd! - Date.now()) / 60000)
    : 0;

  return {
    attempts,
    isLocked,
    remainingMinutes,
    increment,
    reset,
    isInitialized,
  };
}

// ============================================================
// MAIN COMPONENT
// ============================================================
const UserSignIn = () => {
  const router = useRouter();
  const rateLimiter = useRateLimiter();

  const form = useForm<SigninFormData>({
    resolver: zodResolver(SigninSchema),
    defaultValues: { username: "", password: "" },
  });

  const [showVerificationToast, setShowVerificationToast] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verification = params.get("verification");
    const email = params.get("email");
    const google = params.get("google");
    if (google === "otp" && email) {
      setPendingEmail(email);
      setShowOTPDialog(true);
      toast.success("OTP sent to your email. Please verify.");
      window.history.replaceState({}, "", window.location.pathname);
    }

    if (verification === "email-sent" && email) {
      setVerificationEmail(email);
      setShowVerificationToast(true);
      window.history.replaceState({}, "", window.location.pathname);
    } else if (verification === "success") {
      toast.success("Email verified successfully! You can now sign in.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const [showPassword, setShowPassword] = useState(false);
  const [showOTPDialog, setShowOTPDialog] = useState(false);

  // username+password pending (for retry UX) + email for OTP
  const [pendingData, setPendingData] = useState<SigninFormData | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string>("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loadingStates, setLoadingStates] = useState({
    verifyingOtp: false,
    resendingOtp: false,
    signingIn: false,
    google: false,
  });

  // ============================================================
  // OTP HANDLERS
  // ============================================================
  const handleOTPVerify = useCallback(
    async (otp: string) => {
      if (!pendingEmail)
        return { success: false, message: "No email for OTP verification" };

      setLoadingStates((prev) => ({ ...prev, verifyingOtp: true }));

      try {
        const verify = await apiPost("/api/auth/otp/verify", {
          email: pendingEmail,
          code: otp,
        });

        // ✅ treat "ok" as success even if token is not returned
        if (verify.ok) {
          // If backend returns token, keep supporting it (hybrid)
          /*   if (verify.data?.token) saveAuth(verify.data.token); */

          // Always resolve the user from server session/cookie
          /*  const me = await fetch(
            `${API_BASE.replace(/\/+$/, "")}/api/auth_me`,
            {
              method: "GET",
              credentials: "include",
            },
          ); */
          const me = await apiMe();
          const meData = await me.data;

          const role = String(
            meData?.user?.role ?? verify.data?.user?.role ?? "customer",
          );

          safeStorage.setItem(
            "user",
            JSON.stringify(meData?.user ?? verify.data?.user ?? null),
          );

          setShowOTPDialog(false);
          setPendingData(null);
          setPendingEmail("");

          rateLimiter.reset();
          toast.success("Verified! Logging you in...");

          router.replace(routeByRole(role)); // ✅ replace is nicer for auth flows
          return { success: true };
        }

        return {
          success: false,
          message: verify.data?.message || "Invalid verification code",
        };
      } catch (error) {
        console.error("OTP verification failed:", error);
        return { success: false, message: "Verification failed" };
      } finally {
        setLoadingStates((prev) => ({ ...prev, verifyingOtp: false }));
      }
    },
    [pendingEmail, router, rateLimiter],
  );

  const handleOTPResend = useCallback(async () => {
    if (!pendingEmail) return { success: false, message: "No email available" };

    setLoadingStates((prev) => ({ ...prev, resendingOtp: true }));

    try {
      const { ok, data } = await apiPost("/api/auth/otp/request", {
        email: pendingEmail,
      });

      if (ok) {
        toast.success("Verification code resent!");
        return { success: true };
      }

      toast.error(data?.message || "Failed to resend code");
      return {
        success: false,
        message: data?.message || "Failed to resend code",
      };
    } catch (error) {
      console.error("OTP resend failed:", error);
      return { success: false, message: "Failed to resend code" };
    } finally {
      setLoadingStates((prev) => ({ ...prev, resendingOtp: false }));
    }
  }, [pendingEmail]);

  // ============================================================
  // SUBMIT HANDLER (USERNAME LOGIN)
  // ============================================================
  const onSubmit = useCallback(
    async (values: SigninFormData) => {
      if (rateLimiter.isLocked) {
        toast.error(
          `Please wait ${rateLimiter.remainingMinutes} minutes before trying again.`,
        );
        return;
      }

      setFieldErrors({});
      setLoadingStates((prev) => ({ ...prev, signingIn: true }));

      try {
        const { ok, data } = await apiPost("/api/auth/login", {
          username: values.username,
          password: values.password,
        });

        // ✅ OTP required
        if (data?.requiresOtp) {
          if (!data?.email) {
            toast.error("Server did not return email for OTP.");
            return;
          }
          setPendingData(values);
          setPendingEmail(String(data.email));
          setShowOTPDialog(true);
          toast.success(data?.message || "OTP sent to your email!");
          return;
        }

        // ✅ Cookie login success (NO token expected!)
        // ✅ Cookie login success (NO token expected!)
        /* if (ok) {
  const me = await apiMe();
const meData = me.data;

const role = String(
  meData?.user?.role ?? verify.data?.user?.role ?? "customer",
);

safeStorage.setItem(
  "user",
  JSON.stringify(meData?.user ?? verify.data?.user ?? null),
);

setShowOTPDialog(false);
setPendingData(null);
setPendingEmail("");

rateLimiter.reset();
toast.success("Verified! Logging you in...");
router.replace(routeByRole(role));
return { success: true };
} */
        if (ok) {
          const me = await apiMe();

          if (!me.ok) {
            console.error("ME failed:", me.status, me.data);
            toast.error("Login ok, but session not found. Check /api/auth_me.");
            return;
          }

          const role = String(
            me.data?.user?.role ?? data?.user?.role ?? "customer",
          );

          safeStorage.setItem(
            "user",
            JSON.stringify(me.data?.user ?? data?.user ?? null),
          );

          rateLimiter.reset();
          toast.success("Welcome back!");
          router.replace(routeByRole(role));
          return;
        }
        // ❌ login failed
        rateLimiter.increment();
        const msg = data?.message || "Invalid username or password";

        setFieldErrors({ username: msg, password: msg });
        toast.error(msg);
      } catch (error) {
        console.error("Login error:", error);
        rateLimiter.increment();
        toast.error("An error occurred. Please try again.");
      } finally {
        setLoadingStates((prev) => ({ ...prev, signingIn: false }));
      }
    },
    [rateLimiter, router],
  );
  // ============================================================
  // GOOGLE SIGN IN (placeholder)
  // ============================================================
  const handleGoogleSignIn = useCallback(() => {
    // If you already have backend Google OAuth route, use redirect:
    // window.location.href = `${API_BASE.replace(/\/+$/, "")}/api/auth/google`;
    window.location.href = `${API_BASE}/api/auth/google`;
  }, []);

  if (!rateLimiter.isInitialized) return null;

  return (
    <>
      <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background">
        <div className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            <Card className="w-full shadow-lg border-0">
              <CardContent className="p-8 space-y-8">
                <div className="space-y-3 text-center">
                  <h2 className="text-2xl font-bold">Welcome Back!</h2>
                  <p className="text-muted-foreground">
                    Sign in to your account
                  </p>
                </div>

                {rateLimiter.isLocked && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 text-center">
                    <p className="text-destructive font-medium">
                      Too many failed attempts. Please wait{" "}
                      {rateLimiter.remainingMinutes} minutes.
                    </p>
                  </div>
                )}

                <Form {...form}>
                  <form
                    autoComplete="off"
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    <div className="space-y-5">
                      {/* Username Field */}
                      <FormField
                        control={form.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Username</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <User className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                                <Input
                                  type="text"
                                  placeholder="Enter your username"
                                  maxLength={30}
                                  className={cn(
                                    "pl-10 h-12",
                                    fieldErrors.username &&
                                      "border-destructive",
                                  )}
                                  autoCapitalize="none"
                                  autoComplete="username"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Password Field */}
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                                <Input
                                  type={showPassword ? "text" : "password"}
                                  placeholder="Enter your password"
                                  maxLength={60}
                                  className={cn(
                                    "pl-10 h-12",
                                    fieldErrors.password &&
                                      "border-destructive",
                                  )}
                                  autoComplete="current-password"
                                  {...field}
                                />
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() => setShowPassword((v) => !v)}
                                  className="absolute right-3 top-3 text-muted-foreground hover:text-primary"
                                >
                                  {showPassword ? (
                                    <EyeOff className="h-5 w-5" />
                                  ) : (
                                    <Eye className="h-5 w-5" />
                                  )}
                                </button>
                                <div className="flex items-center justify-end">
                                  <Link
                                    href="/forgotpass"
                                    className="text-sm text-violet-400 transition hover:text-violet-300"
                                  >
                                    Forgot password?
                                  </Link>
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {(fieldErrors.username || fieldErrors.password) && (
                        <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                          <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                          <p className="text-sm text-destructive">
                            {fieldErrors.username || fieldErrors.password}
                          </p>
                        </div>
                      )}

                      
                    </div>

                    <div className="space-y-6">
                      <Button type="submit" className="w-full h-12">
                        {rateLimiter.isLocked ? (
                          `Locked (${rateLimiter.remainingMinutes} min)`
                        ) : loadingStates.signingIn ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Signing in...
                          </>
                        ) : (
                          "Sign in"
                        )}
                      </Button>

                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <Separator />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background px-2 text-muted-foreground">
                            Or continue with
                          </span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        className="w-full h-12"
                        onClick={handleGoogleSignIn}
                        disabled={loadingStates.google}
                      >
                        {loadingStates.google ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Signing in with Google...
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                              <path
                                fill="#4285F4"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                              />
                              <path
                                fill="#34A853"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                              />
                              <path
                                fill="#FBBC05"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                              />
                              <path
                                fill="#EA4335"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                              />
                            </svg>
                            Continue with Google
                          </>
                        )}
                      </Button>

                      <div className="space-y-4">
                        <Separator />
                        <p className="text-center text-sm text-muted-foreground">
                          Don't have an account?{" "}
                          <Link
                            href="/signup"
                            className={cn(
                              "font-medium text-primary hover:underline",
                            )}
                            tabIndex={-1}
                          >
                            Create an account
                          </Link>
                        </p>
                      </div>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <OTPDialog
        isOpen={showOTPDialog}
        onClose={() => {
          setShowOTPDialog(false);
          setPendingData(null);
          setPendingEmail("");
        }}
        onVerify={handleOTPVerify}
        email={pendingEmail}
        onResendOTP={handleOTPResend}
        isLoading={loadingStates.verifyingOtp || loadingStates.signingIn}
      />

      <AnimatePresence>
        {showVerificationToast && (
          <VerificationToast
            email={verificationEmail}
            onClose={() => setShowVerificationToast(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default UserSignIn;
