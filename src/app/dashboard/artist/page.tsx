"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Clock,
  DollarSign,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  MessageSquare,
  Mic2,
  Settings,
  Star,
  UserCircle2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

const PROFILE_HREF = "/profile";
const DASHBOARD_HREF = "/dashboard/artist";

type GigItem = {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  status: "Confirmed" | "Pending";
  pay: number;
};

type InquiryItem = {
  id: string;
  from: string;
  eventName: string;
  genre: string;
  dateLabel: string;
  budget: number;
};

type ReviewItem = {
  id: string;
  name: string;
  rating: number;
  comment: string;
};

const MOCK_GIGS: GigItem[] = [
  {
    id: "gig-001",
    title: "Indie Nights Live",
    dateLabel: "Mar 18, 2026",
    timeLabel: "7:00 PM - 10:00 PM",
    location: "Quezon City",
    status: "Confirmed",
    pay: 6500,
  },
  {
    id: "gig-002",
    title: "Campus Music Fest",
    dateLabel: "Mar 22, 2026",
    timeLabel: "5:30 PM - 9:00 PM",
    location: "Manila",
    status: "Pending",
    pay: 8000,
  },
];

const MOCK_INQUIRIES: InquiryItem[] = [
  {
    id: "inq-001",
    from: "Nova Events",
    eventName: "Acoustic Friday Sessions",
    genre: "OPM",
    dateLabel: "Mar 29, 2026",
    budget: 5000,
  },
  {
    id: "inq-002",
    from: "Mika D.",
    eventName: "Private Birthday Performance",
    genre: "Pop",
    dateLabel: "Apr 02, 2026",
    budget: 7000,
  },
];

const MOCK_REVIEWS: ReviewItem[] = [
  {
    id: "rev-001",
    name: "QC Sounds",
    rating: 5,
    comment: "Very professional and madaling kausap. Solid live performance.",
  },
  {
    id: "rev-002",
    name: "Luna Bar",
    rating: 4.8,
    comment: "Crowd loved the set. Arrived on time and great stage presence.",
  },
];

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

export default function ArtistDashboardPage() {
  const router = useRouter();

  const [available, setAvailable] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const stats = useMemo(() => {
    return {
      upcomingShows: 4,
      inquiries: 6,
      earningsMonth: 24500,
      rating: 4.9,
    };
  }, []);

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

      window.location.href = "/";
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-6 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-900">
                <Mic2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">Artist</p>
                <p className="truncate text-xs text-zinc-400">
                  Performer • Metro Manila
                </p>
              </div>
            </div>

            <Separator className="my-4 bg-zinc-800" />

            <nav className="space-y-1">
              <SidebarLink
                icon={<LayoutDashboard className="h-4 w-4" />}
                label="Dashboard"
                href={DASHBOARD_HREF}
                active
              />
              <SidebarLink
                icon={<CalendarDays className="h-4 w-4" />}
                label="My Gigs"
                href="/dashboard/artist/gigs"
              />
              <SidebarLink
                icon={<MessageSquare className="h-4 w-4" />}
                label="Messages"
                href="/dashboard/artist/messages"
              />
              <SidebarLink
                icon={<Bell className="h-4 w-4" />}
                label="Inquiries"
                href="/dashboard/artist/inquiries"
              />
              <SidebarLink
                icon={<UserCircle2 className="h-4 w-4" />}
                label="My Profile"
                href={PROFILE_HREF}
              />
              <SidebarLink
                icon={<Settings className="h-4 w-4" />}
                label="Settings"
                href="/dashboard/artist/settings"
              />
            </nav>

            <Separator className="my-4 bg-zinc-800" />

            <div className="flex items-center justify-between rounded-xl bg-zinc-900/60 px-3 py-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    available ? "bg-emerald-400" : "bg-zinc-500"
                  )}
                />
                <p className="text-xs text-zinc-200">Available</p>
              </div>

              <Switch
                checked={available}
                onCheckedChange={setAvailable}
                className="data-[state=checked]:bg-emerald-500"
              />
            </div>

            <Button
              variant="outline"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-4 w-full border-red-900 bg-red-950/20 text-red-200 hover:bg-red-950/40"
            >
              {loggingOut ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 h-4 w-4" />
              )}
              Logout
            </Button>
          </div>
        </aside>

        <main className="flex-1">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs text-zinc-400">ARTIST PORTAL</p>
                <h1 className="mt-1 text-2xl font-semibold">
                  Welcome back, Ace 👋
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Track your gigs, messages, and incoming bookings in one place.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  className="bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                  asChild
                >
                  <Link href="/dashboard/artist/gigs">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    View gigs
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  className="border-zinc-800 bg-transparent hover:bg-zinc-900"
                >
                  <Link href={PROFILE_HREF}>
                    <UserCircle2 className="mr-2 h-4 w-4" />
                    Edit profile
                  </Link>
                </Button>

                <Button
                  variant="outline"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="border-red-900 bg-red-950/20 text-red-200 hover:bg-red-950/40 md:hidden"
                >
                  {loggingOut ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="mr-2 h-4 w-4" />
                  )}
                  Logout
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Upcoming shows"
              value={String(stats.upcomingShows)}
              sub="Next 30 days"
              icon={<CalendarDays className="h-5 w-5" />}
            />
            <StatCard
              label="Open inquiries"
              value={String(stats.inquiries)}
              sub="Awaiting response"
              icon={<Bell className="h-5 w-5" />}
            />
            <StatCard
              label="This month earnings"
              value={`₱${stats.earningsMonth.toLocaleString()}`}
              sub="Estimated payout"
              icon={<DollarSign className="h-5 w-5" />}
            />
            <StatCard
              label="Average rating"
              value={String(stats.rating)}
              sub="From recent reviews"
              icon={<Star className="h-5 w-5" />}
            />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-5">
                <SectionTitle
                  title="Upcoming gigs"
                  right={
                    <Badge
                      variant="outline"
                      className="border-zinc-800 bg-zinc-900/40 text-zinc-300"
                    >
                      {MOCK_GIGS.length} scheduled
                    </Badge>
                  }
                />

                <Separator className="my-4 bg-zinc-800" />

                <div className="space-y-4">
                  {MOCK_GIGS.map((gig) => (
                    <div
                      key={gig.id}
                      className="rounded-2xl border border-zinc-800 bg-zinc-900/20 p-4"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              className={cn(
                                gig.status === "Confirmed"
                                  ? "border-emerald-900 bg-emerald-950 text-emerald-100"
                                  : "border-yellow-700 bg-yellow-500 text-black"
                              )}
                            >
                              {gig.status}
                            </Badge>
                          </div>

                          <h3 className="mt-3 text-lg font-semibold text-zinc-100">
                            {gig.title}
                          </h3>

                          <div className="mt-3 grid gap-2 text-sm text-zinc-400 sm:grid-cols-3">
                            <div className="flex items-center gap-2">
                              <CalendarDays className="h-4 w-4 text-zinc-500" />
                              <span>{gig.dateLabel}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-zinc-500" />
                              <span>{gig.timeLabel}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-zinc-500" />
                              <span>{gig.location}</span>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 rounded-xl bg-zinc-900 px-3 py-2 text-right">
                          <p className="text-xs text-zinc-500">Talent fee</p>
                          <p className="text-sm font-semibold text-zinc-100">
                            ₱{gig.pay.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-zinc-800 bg-zinc-950/60">
                <CardContent className="p-5">
                  <SectionTitle
                    title="New inquiries"
                    right={
                      <Badge
                        variant="outline"
                        className="border-zinc-800 bg-zinc-900/40 text-zinc-300"
                      >
                        {MOCK_INQUIRIES.length} new
                      </Badge>
                    }
                  />

                  <Separator className="my-4 bg-zinc-800" />

                  <div className="space-y-3">
                    {MOCK_INQUIRIES.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/20 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-zinc-100">
                              {item.eventName}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500">
                              From {item.from}
                            </p>
                            <p className="mt-2 text-xs text-zinc-400">
                              {item.genre} • {item.dateLabel}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-zinc-500">Budget</p>
                            <p className="text-sm font-semibold text-zinc-100">
                              ₱{item.budget.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-zinc-800 bg-zinc-950/60">
                <CardContent className="p-5">
                  <SectionTitle title="Recent reviews" />

                  <Separator className="my-4 bg-zinc-800" />

                  <div className="space-y-3">
                    {MOCK_REVIEWS.map((review) => (
                      <div
                        key={review.id}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/20 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium text-zinc-100">
                            {review.name}
                          </p>
                          <div className="flex items-center gap-1 text-sm text-yellow-400">
                            <Star className="h-4 w-4 fill-current" />
                            <span>{review.rating}</span>
                          </div>
                        </div>

                        <p className="mt-2 text-sm text-zinc-400">
                          {review.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}