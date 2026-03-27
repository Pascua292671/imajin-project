"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArchiveRestore,
  Building2,
  CalendarDays,
  ChevronRight,
  Clock3,
  Eye,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  PencilLine,
  Plus,
  RefreshCw,
  Settings,
  Ticket,
  Trash2,
  Upload,
  UserCircle2,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

const CREATE_EVENT_HREF = "/dashboard/organizer/create";
const PROFILE_HREF = "/profile";

type DbEventStatus = "draft" | "published" | "unpublished";

type DbEventRow = {
  id: string;
  title: string;
  poster_url: string | null;
  time_text: string | null;
  location: string | null;
  event_date?: string | null;
  status: DbEventStatus;
  created_at?: string | null;
};

type OrganizerProfileResponse = {
  role?: "organizer";
  user?: {
    id?: string | number;
    full_name?: string | null;
    username?: string | null;
    email?: string | null;
    phone?: string | null;
    birthday?: string | null;
    email_verified?: number | null;
    profile_image_url?: string | null;
  };
  profile?: {
    organizer_name?: string | null;
    company_name?: string | null;
    city?: string | null;
    barangay?: string | null;
    business_email?: string | null;
    business_phone?: string | null;
    street_address?: string | null;
    profile_image_url?: string | null;
  } | null;
};

type OrganizerHeader = {
  repName: string;
  username: string;
  organizerName: string;
  companyName: string;
  locationLabel: string;
  email: string;
  phone: string;
  profileImageUrl: string;
};

function getToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
}

function buildAuthHeaders(extra?: HeadersInit): HeadersInit {
  const token = getToken();

  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

function formatDateLabel(dateStr?: string | null, createdAt?: string | null) {
  const value = dateStr || createdAt;
  if (!value) return "—";

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";

  return d.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function statusBadge(status: DbEventStatus) {
  switch (status) {
    case "draft":
      return "border-yellow-600 bg-yellow-400 text-black";
    case "published":
      return "border-emerald-900 bg-emerald-950 text-emerald-100";
    case "unpublished":
      return "border-zinc-700 bg-zinc-950 text-zinc-300";
    default:
      return "border-zinc-700 bg-zinc-950 text-zinc-300";
  }
}

function statusLabel(status: DbEventStatus) {
  switch (status) {
    case "draft":
      return "Draft";
    case "published":
      return "Published";
    case "unpublished":
      return "Unpublished";
    default:
      return "Unknown";
  }
}

function StatCard({
  label,
  value,
  icon,
  sub,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  sub?: string;
}) {
  return (
    <Card className="border-zinc-800 bg-zinc-950/60">
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-zinc-400">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-zinc-100">{value}</p>
            {sub ? <p className="mt-1 text-xs text-zinc-500">{sub}</p> : null}
          </div>
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-900 text-zinc-100">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SectionTitle({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-sm font-semibold tracking-wide text-zinc-100">
        {title}
      </h2>
      {right}
    </div>
  );
}

function SidebarLink({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center justify-between rounded-xl px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900",
        active ? "bg-zinc-900 text-zinc-100" : ""
      )}
    >
      <span className="flex items-center gap-2">
        <span className="text-zinc-400">{icon}</span>
        {label}
      </span>
      <ChevronRight className="h-4 w-4 text-zinc-600" />
    </Link>
  );
}

function extractEvents(data: unknown): DbEventRow[] {
  if (Array.isArray(data)) return data as DbEventRow[];

  if (
    data &&
    typeof data === "object" &&
    "events" in data &&
    Array.isArray((data as { events?: unknown }).events)
  ) {
    return (data as { events: DbEventRow[] }).events;
  }

  if (
    data &&
    typeof data === "object" &&
    "data" in data &&
    Array.isArray((data as { data?: unknown }).data)
  ) {
    return (data as { data: DbEventRow[] }).data;
  }

  return [];
}

function buildOrganizerHeader(
  data: OrganizerProfileResponse | null
): OrganizerHeader {
  const repName = data?.user?.full_name || data?.user?.username || "Organizer";
  const username = data?.user?.username || "";
  const organizerName = data?.profile?.organizer_name || "Organizer";
  const companyName = data?.profile?.company_name || "No company yet";
  const city = data?.profile?.city || "";
  const barangay = data?.profile?.barangay || "";
  const email =
    data?.profile?.business_email || data?.user?.email || "No email yet";
  const phone =
    data?.profile?.business_phone || data?.user?.phone || "No phone yet";

  return {
    repName,
    username,
    organizerName,
    companyName,
    locationLabel:
      [barangay, city].filter(Boolean).join(", ") || "Location not set",
    email,
    phone,
    profileImageUrl:
      data?.profile?.profile_image_url ||
      data?.user?.profile_image_url ||
      "/default-avatar.png",
  };
}

export default function OrganizerDashboardPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<OrganizerProfileResponse | null>(null);
  const [events, setEvents] = useState<DbEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const header = useMemo(() => buildOrganizerHeader(profile), [profile]);

  const stats = useMemo(() => {
    const total = events.length;
    const published = events.filter((e) => e.status === "published").length;
    const drafts = events.filter((e) => e.status === "draft").length;
    const unpublished = events.filter((e) => e.status === "unpublished").length;

    return { total, published, drafts, unpublished };
  }, [events]);

  async function fetchProfile() {
    const candidates = [
      `${API_BASE}/api/profile/me`,
      `${API_BASE}/api/auth/me`,
      `${API_BASE}/api/users/me`,
      `${API_BASE}/api/me`,
    ];

    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          method: "GET",
          credentials: "include",
          headers: buildAuthHeaders(),
          cache: "no-store",
        });

        if (!res.ok) continue;

        const data = await res.json().catch(() => null);
        if (data) {
          setProfile(data);
          return;
        }
      } catch {
        continue;
      }
    }

    setProfile(null);
  }

  async function fetchEvents() {
    const candidates = [
      `${API_BASE}/api/events`,
      `${API_BASE}/api/events/my-events`,
      `${API_BASE}/api/organizer/events`,
    ];

    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          method: "GET",
          credentials: "include",
          headers: buildAuthHeaders(),
          cache: "no-store",
        });

        if (!res.ok) continue;

        const data = await res.json().catch(() => null);
        const rows = extractEvents(data);

        if (Array.isArray(rows)) {
          setEvents(rows);
          return;
        }
      } catch {
        continue;
      }
    }

    setEvents([]);
  }

  async function loadAll(showLoader = true) {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      await Promise.all([fetchProfile(), fetchEvents()]);
    } catch {
      toast.error("Failed to load dashboard");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadAll(true);
  }, []);

  async function handlePublishEvent(eventId: string) {
    try {
      setBusyEventId(eventId);

      const res = await fetch(`${API_BASE}/api/events/${eventId}/publish`, {
        method: "PATCH",
        credentials: "include",
        headers: buildAuthHeaders(),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to publish event");
      }

      toast.success("Event published");
      await loadAll(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to publish event");
    } finally {
      setBusyEventId(null);
    }
  }

  async function handleUnpublishEvent(eventId: string) {
    try {
      setBusyEventId(eventId);

      const res = await fetch(`${API_BASE}/api/events/${eventId}/unpublish`, {
        method: "PATCH",
        credentials: "include",
        headers: buildAuthHeaders(),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to unpublish event");
      }

      toast.success("Event unpublished");
      await loadAll(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to unpublish event");
    } finally {
      setBusyEventId(null);
    }
  }

  async function handleDeleteEvent(eventId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );
    if (!confirmed) return;

    try {
      setBusyEventId(eventId);

      const res = await fetch(`${API_BASE}/api/events/${eventId}`, {
        method: "DELETE",
        credentials: "include",
        headers: buildAuthHeaders(),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to delete event");
      }

      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      toast.success("Event deleted");
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete event");
    } finally {
      setBusyEventId(null);
    }
  }

/*   async function handleLogout() {
    try {
      setLoggingOut(true);

      const candidates = [
        `${API_BASE}/api/auth/logout`,
        `${API_BASE}/api/logout`,
      ];

      let success = false;

      for (const url of candidates) {
        try {
          const res = await fetch(url, {
            method: "POST",
            credentials: "include",
            headers: buildAuthHeaders({
              "Content-Type": "application/json",
            }),
          });

          if (res.ok) {
            success = true;
            break;
          }
        } catch {
          continue;
        }
      }

      localStorage.removeItem("token");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authToken");

      toast.success(success ? "Logged out successfully" : "Session cleared");
      router.replace("/");
    } catch {
      toast.error("Failed to logout");
    } finally {
      setLoggingOut(false);
    }
  } */


    async function handleLogout() {
  try {
    setLoggingOut(true);

    const candidates = [
      `${API_BASE.replace(/\/+$/, "")}/api/auth/logout`,
      `${API_BASE.replace(/\/+$/, "")}/api/logout`,
    ];

    let success = false;

    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...buildAuthHeaders(),
          },
        });

        if (res.ok) {
          success = true;
          break;
        }
      } catch {
        // try next candidate
      }
    }

    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authToken");
    sessionStorage.clear();

    toast.success(success ? "Logged out successfully" : "Session cleared");

    // full redirect para reset lahat ng protected state/middleware/client cache
    window.location.href = "/";
  } catch (error) {
    console.error("Logout error:", error);
    toast.error("Failed to logout");
  } finally {
    setLoggingOut(false);
  }
}

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <Card className="border-zinc-800 bg-zinc-950/60">
            <CardContent className="flex items-center gap-3 p-6 text-sm text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading organizer dashboard...
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="space-y-6">
            <Card className="overflow-hidden border-zinc-800 bg-zinc-950/60">
              <div className="h-20 bg-linear-to-r from-zinc-800 to-zinc-900" />
              <CardContent className="-mt-10 p-4">
                <div className="flex flex-col items-center text-center">
                  <img
                    src={header.profileImageUrl}
                    alt={header.organizerName}
                    className="h-20 w-20 rounded-full border-4 border-[#0b0b0f] object-cover"
                  />

                  <p className="mt-3 text-base font-semibold text-zinc-100">
                    {header.organizerName}
                  </p>
                  <p className="text-sm text-zinc-400">{header.companyName}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {header.locationLabel}
                  </p>

                  <div className="mt-4 w-full space-y-2 text-left text-xs text-zinc-400">
                    <div className="rounded-xl bg-zinc-900/70 px-3 py-2">
                      <span className="block text-zinc-500">Representative</span>
                      <span className="text-zinc-200">{header.repName}</span>
                    </div>
                    <div className="rounded-xl bg-zinc-900/70 px-3 py-2">
                      <span className="block text-zinc-500">Email</span>
                      <span className="break-all text-zinc-200">
                        {header.email}
                      </span>
                    </div>
                    <div className="rounded-xl bg-zinc-900/70 px-3 py-2">
                      <span className="block text-zinc-500">Phone</span>
                      <span className="text-zinc-200">{header.phone}</span>
                    </div>
                  </div>

                  <div className="mt-4 grid w-full gap-2">
                    <Button
                      asChild
                      variant="outline"
                      className="text-white hover:text-white border-zinc-800 bg-transparent hover:bg-zinc-900"
                    >
                      <Link href={PROFILE_HREF}>
                        <Settings className="mr-2 h-4 w-4 text-white" />
                        Edit Profile
                      </Link>
                    </Button>

                    {header.username ? (
                      <Button
                        asChild
                        variant="outline"
                        className="text-white hover:text-white border-zinc-800 bg-transparent hover:bg-zinc-900"
                      >
                        <Link href={`/profile/organizer/${header.username}`}>
                          <UserCircle2 className="mr-2 h-4 w-4" />
                          View Public Profile
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-4">
                <div className="mb-3 flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-2xl bg-zinc-900">
                    <Building2 className="h-5 w-5 text-zinc-100" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-100">
                      Organizer Menu
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      Manage account and events
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <SidebarLink
                    href="/dashboard/organizer"
                    label="Dashboard"
                    icon={<LayoutDashboard className="h-4 w-4" />}
                    active
                  />
                  <SidebarLink
                    href={CREATE_EVENT_HREF}
                    label="Create Event"
                    icon={<Plus className="h-4 w-4" />}
                  />
                  <SidebarLink
                    href={PROFILE_HREF}
                    label="My Profile"
                    icon={<UserCircle2 className="h-4 w-4" />}
                  />
                </div>

                <Separator className="my-4 bg-zinc-800" />

                <Button
                  variant="outline"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="w-full border-red-900 bg-red-950/20 text-red-200 hover:bg-red-950/40"
                >
                  {loggingOut ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="mr-2 h-4 w-4" />
                  )}
                  Logout
                </Button>
              </CardContent>
            </Card>
          </div>
        </aside>

        <main className="space-y-6">
          <div className="flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-950/60 p-5 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                Organizer Portal
              </p>
              <h1 className="mt-1 text-2xl font-semibold text-zinc-100">
                Welcome, {header.repName}
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                {header.companyName} • {header.locationLabel}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                className="bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
              >
                <Link href={CREATE_EVENT_HREF}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Event
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="border-zinc-800 bg-transparent hover:bg-zinc-900"
              >
                <Link href={PROFILE_HREF}>
                  <Settings className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </Button>

              <Button
                variant="outline"
                onClick={() => loadAll(false)}
                disabled={refreshing}
                className="border-zinc-800 bg-transparent hover:bg-zinc-900"
              >
                {refreshing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                Refresh
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Events"
              value={String(stats.total)}
              sub="All organizer events"
              icon={<CalendarDays className="h-5 w-5" />}
            />
            <StatCard
              label="Published"
              value={String(stats.published)}
              sub="Live and visible"
              icon={<Upload className="h-5 w-5" />}
            />
            <StatCard
              label="Drafts"
              value={String(stats.drafts)}
              sub="Not yet ready"
              icon={<Ticket className="h-5 w-5" />}
            />
            <StatCard
              label="Unpublished"
              value={String(stats.unpublished)}
              sub="Hidden events"
              icon={<Users className="h-5 w-5" />}
            />
          </div>

          <Card className="border-zinc-800 bg-zinc-950/60">
            <CardContent className="p-5">
              <SectionTitle
                title="Your events"
                right={
                  <Badge
                    variant="outline"
                    className="border-zinc-800 bg-zinc-900/40 text-zinc-300"
                  >
                    {events.length} total
                  </Badge>
                }
              />

              <Separator className="my-4 bg-zinc-800" />

              {events.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 p-8 text-center">
                  <p className="text-sm text-zinc-300">No events yet.</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Create your first event to start managing tickets and
                    publishing.
                  </p>

                  <Button
                    asChild
                    className="mt-4 bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                  >
                    <Link href={CREATE_EVENT_HREF}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Event
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {events.map((e) => {
                    const isBusy = busyEventId === e.id;

                    return (
                      <div
                        key={e.id}
                        className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/20"
                      >
                        <div className="grid gap-4 p-4 lg:grid-cols-[180px_1fr]">
                          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                            {e.poster_url ? (
                              <img
                                src={e.poster_url}
                                alt={e.title}
                                className="h-[160px] w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-[160px] items-center justify-center text-sm text-zinc-500">
                                No poster
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge className={statusBadge(e.status)}>
                                    {statusLabel(e.status)}
                                  </Badge>
                                </div>

                                <h3 className="mt-3 truncate text-xl font-semibold text-zinc-100">
                                  {e.title || "Untitled event"}
                                </h3>

                                <div className="mt-3 grid gap-2 text-sm text-zinc-400 sm:grid-cols-3">
                                  <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-zinc-500" />
                                    <span className="truncate">
                                      {e.location || "No location yet"}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <CalendarDays className="h-4 w-4 text-zinc-500" />
                                    <span>
                                      {formatDateLabel(
                                        e.event_date,
                                        e.created_at ?? undefined
                                      )}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <Clock3 className="h-4 w-4 text-zinc-500" />
                                    <span>{e.time_text || "No time yet"}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 md:justify-end">
                                <Button
                                  asChild
                                  variant="outline"
                                  className="border-zinc-800 bg-transparent text-white hover:bg-white hover:text-black"
                                  disabled={isBusy}
                                >
                                  <Link href={`/dashboard/organizer/${e.id}`}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    View
                                  </Link>
                                </Button>

                                <Button
                                  asChild
                                  variant="outline"
                                  className="border-zinc-800 bg-transparent text-white hover:bg-white hover:text-black"
                                  disabled={isBusy}
                                >
                                  <Link
                                    href={`/dashboard/organizer/${e.id}/edit`}
                                  >
                                    <PencilLine className="mr-2 h-4 w-4" />
                                    Edit
                                  </Link>
                                </Button>

                                <Button
                                  asChild
                                  variant="outline"
                                  className="border-zinc-800 bg-transparent text-white hover:bg-white hover:text-black"
                                  disabled={isBusy}
                                >
                                  <Link
                                    href={`/dashboard/organizer/${e.id}/tier`}
                                  >
                                    <Ticket className="mr-2 h-4 w-4" />
                                    Tier
                                  </Link>
                                </Button>

                                {e.status !== "published" ? (
                                  <Button
                                    variant="outline"
                                    className="border-emerald-900 bg-emerald-950/30 text-emerald-200 hover:bg-emerald-950/50"
                                    onClick={() => handlePublishEvent(e.id)}
                                    disabled={isBusy}
                                  >
                                    {isBusy ? (
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                      <Upload className="mr-2 h-4 w-4" />
                                    )}
                                    Publish
                                  </Button>
                                ) : (
                                  <Button
                                    variant="outline"
                                    className="border-yellow-900 bg-yellow-950/30 text-yellow-200 hover:bg-yellow-950/50"
                                    onClick={() => handleUnpublishEvent(e.id)}
                                    disabled={isBusy}
                                  >
                                    {isBusy ? (
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                      <ArchiveRestore className="mr-2 h-4 w-4" />
                                    )}
                                    Unpublish
                                  </Button>
                                )}

                                <Button
                                  variant="outline"
                                  className="border-red-900 bg-red-950/30 text-red-200 hover:bg-red-950/50"
                                  onClick={() => handleDeleteEvent(e.id)}
                                  disabled={isBusy}
                                >
                                  {isBusy ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="mr-2 h-4 w-4" />
                                  )}
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}