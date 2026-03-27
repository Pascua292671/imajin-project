"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Music,
  Settings,
  Star,
  UserCircle2,
  XCircle,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { logoutLocal } from "@/lib/logout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

const PROFILE_HREF = "/profile";
const DASHBOARD_HREF = "/dashboard/sessionist";

type BookingRequest = {
  id: string;
  title: string;
  clientName: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  pay: number;
  genre: string;
  notes?: string;
};

type ScheduleItem = {
  id: string;
  title: string;
  timeLabel: string;
  location: string;
  status: "Confirmed" | "Pending";
};

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
};

const MOCK_REQUESTS: BookingRequest[] = [
  {
    id: "br-001",
    title: "R&B Night Live",
    clientName: "Organizer: QC Sounds",
    dateLabel: "Mar 10, 2026",
    timeLabel: "8:00 PM - 11:00 PM",
    location: "Quezon City",
    pay: 4500,
    genre: "R&B",
    notes: "Need clean tone + backing fills. Bring your pedalboard.",
  },
  {
    id: "br-002",
    title: "OPM Acoustic Set",
    clientName: "Client: Migs A.",
    dateLabel: "Mar 14, 2026",
    timeLabel: "6:30 PM - 9:00 PM",
    location: "Makati",
    pay: 3000,
    genre: "OPM",
    notes: "2 sets, light percussion optional.",
  },
];

const MOCK_SCHEDULE: ScheduleItem[] = [
  {
    id: "sc-1",
    title: "Soundcheck • Jazz Lounge",
    timeLabel: "4:30 PM",
    location: "BGC",
    status: "Confirmed",
  },
  {
    id: "sc-2",
    title: "Gig • Jazz Lounge",
    timeLabel: "8:00 PM",
    location: "BGC",
    status: "Confirmed",
  },
  {
    id: "sc-3",
    title: "Inquiry Call • Organizer",
    timeLabel: "10:30 PM",
    location: "Online",
    status: "Pending",
  },
];

const MOCK_REVIEWS: Review[] = [
  {
    id: "rv-1",
    name: "Ari K.",
    rating: 5,
    comment: "Super professional. Clean timing and easy to work with.",
  },
  {
    id: "rv-2",
    name: "Mika S.",
    rating: 4,
    comment: "Great tone and fast setup. Would book again.",
  },
];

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

export default function SessionistDashboardPage() {
  const router = useRouter();
  const [available, setAvailable] = useState(true);
  const [requests, setRequests] = useState(MOCK_REQUESTS);

  const stats = useMemo(() => {
    const upcoming = 3;
    const newRequests = requests.length;
    const earningsMonth = 18500;
    const rating = 4.8;

    return {
      upcoming,
      newRequests,
      earningsMonth,
      rating,
    };
  }, [requests.length]);

  function acceptRequest(id: string) {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }

  function declineRequest(id: string) {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }

  const handleLogout = () => {
    logoutLocal();
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-6 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-900">
                <Music className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">Sessionist</p>
                <p className="truncate text-xs text-zinc-400">
                  Guitarist • Metro Manila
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
                href="/dashboard/sessionist/gigs"
              />
              <SidebarLink
                icon={<MessageSquare className="h-4 w-4" />}
                label="Messages"
                href="/dashboard/sessionist/messages"
              />
              <SidebarLink
                icon={<Bell className="h-4 w-4" />}
                label="Requests"
                href="/dashboard/sessionist/requests"
              />
              <SidebarLink
                icon={<UserCircle2 className="h-4 w-4" />}
                label="My Profile"
                href={PROFILE_HREF}
              />
              <SidebarLink
                icon={<Settings className="h-4 w-4" />}
                label="Settings"
                href="/dashboard/sessionist/settings"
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
              variant="ghost"
              className="mt-4 w-full justify-between text-zinc-200 hover:bg-zinc-900"
              onClick={handleLogout}
            >
              <span className="flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                Logout
              </span>
              <ChevronRight className="h-4 w-4 text-zinc-500" />
            </Button>
          </div>
        </aside>

        <main className="flex-1">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs text-zinc-400">SESSIONIST PORTAL</p>
                <h1 className="mt-1 text-2xl font-semibold">
                  Welcome back, Ace 👋
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Manage requests, gigs, and availability in one place.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button className="bg-zinc-100 text-zinc-900 hover:bg-zinc-200" asChild>
                  <Link href="/dashboard/sessionist/gigs">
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
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Upcoming gigs"
              value={String(stats.upcoming)}
              sub="Next 30 days"
              icon={<CalendarDays className="h-5 w-5" />}
            />
            <StatCard
              label="New requests"
              value={String(stats.newRequests)}
              sub="Needs action"
              icon={<Bell className="h-5 w-5" />}
            />
            <StatCard
              label="Earnings (month)"
              value={`₱${stats.earningsMonth.toLocaleString()}`}
              sub="Est. completed gigs"
              icon={<DollarSign className="h-5 w-5" />}
            />
            <StatCard
              label="Rating"
              value={stats.rating.toFixed(1)}
              sub="Last 10 reviews"
              icon={<Star className="h-5 w-5" />}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card className="border-zinc-800 bg-zinc-950/60 lg:col-span-2">
              <CardContent className="p-5">
                <SectionTitle
                  title="Booking requests"
                  right={
                    <Link
                      href="/dashboard/sessionist/requests"
                      className="text-xs text-zinc-400 hover:text-zinc-200"
                    >
                      View all
                    </Link>
                  }
                />

                <Separator className="my-4 bg-zinc-800" />

                {requests.length === 0 ? (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                    <p className="text-sm text-zinc-300">
                      No pending requests. Nice — you’re all caught up.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {requests.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4"
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-semibold">
                                {r.title}
                              </p>
                              <Badge className="border border-zinc-800 bg-zinc-900 text-zinc-200">
                                {r.genre}
                              </Badge>
                              <Badge className="border border-zinc-800 bg-black text-white">
                                ₱{r.pay.toLocaleString()}
                              </Badge>
                            </div>

                            <p className="mt-1 text-xs text-zinc-400">
                              {r.clientName}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-300">
                              <span className="inline-flex items-center gap-1 text-zinc-300">
                                <CalendarDays className="h-4 w-4 text-zinc-500" />
                                {r.dateLabel}
                              </span>
                              <span className="inline-flex items-center gap-1 text-zinc-300">
                                <Clock className="h-4 w-4 text-zinc-500" />
                                {r.timeLabel}
                              </span>
                              <span className="inline-flex items-center gap-1 text-zinc-300">
                                <MapPin className="h-4 w-4 text-zinc-500" />
                                {r.location}
                              </span>
                            </div>

                            {r.notes ? (
                              <p className="mt-3 text-xs text-zinc-400">
                                <span className="text-zinc-300">Notes:</span>{" "}
                                {r.notes}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex gap-2 md:flex-col md:items-stretch">
                            <Button
                              className="bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                              onClick={() => acceptRequest(r.id)}
                            >
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Accept
                            </Button>
                            <Button
                              variant="outline"
                              className="border-zinc-800 bg-transparent hover:bg-zinc-900"
                              onClick={() => declineRequest(r.id)}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Decline
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-zinc-800 bg-zinc-950/60">
                <CardContent className="p-5">
                  <SectionTitle title="Today’s schedule" />
                  <Separator className="my-4 bg-zinc-800" />

                  <div className="space-y-3">
                    {MOCK_SCHEDULE.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/30 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {item.title}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-3 text-xs text-zinc-400">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {item.timeLabel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {item.location}
                            </span>
                          </div>
                        </div>

                        <Badge
                          className={cn(
                            "border",
                            item.status === "Confirmed"
                              ? "border-emerald-900 bg-emerald-950 text-emerald-200"
                              : "border-zinc-700 bg-zinc-900 text-zinc-200"
                          )}
                        >
                          {item.status}
                        </Badge>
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
                    {MOCK_REVIEWS.map((rv) => (
                      <div
                        key={rv.id}
                        className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium">{rv.name}</p>
                          <div className="inline-flex items-center gap-1 text-xs text-zinc-300">
                            <Star className="h-4 w-4 text-zinc-500" />
                            {rv.rating.toFixed(1)}
                          </div>
                        </div>
                        <p className="mt-2 text-xs text-zinc-400">{rv.comment}</p>
                      </div>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    className="mt-4 w-full border-zinc-800 bg-transparent hover:bg-zinc-900"
                  >
                    View all reviews
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mt-6 md:hidden">
            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-4">
                <p className="text-xs text-zinc-400">Quick navigation</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <MobileNav
                    href="/dashboard/sessionist/gigs"
                    icon={<CalendarDays className="h-4 w-4" />}
                    label="My Gigs"
                  />
                  <MobileNav
                    href="/dashboard/sessionist/requests"
                    icon={<Bell className="h-4 w-4" />}
                    label="Requests"
                  />
                  <MobileNav
                    href="/dashboard/sessionist/messages"
                    icon={<MessageSquare className="h-4 w-4" />}
                    label="Messages"
                  />
                  <MobileNav
                    href={PROFILE_HREF}
                    icon={<UserCircle2 className="h-4 w-4" />}
                    label="Profile"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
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

function MobileNav({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
    >
      <span className="text-zinc-400">{icon}</span>
      {label}
    </Link>
  );
}