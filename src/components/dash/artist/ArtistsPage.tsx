"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
  Sparkles,
  Star,
  UserCircle2,
  Users,
  XCircle,
  BadgeCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

/* =========================================================
   TEMP TYPES
   Replace these later with your backend response types
========================================================= */
type Invite = {
  id: string;
  title: string;
  organizer: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  fee: number;
  genre: string;
  notes?: string;
};

type ScheduleItem = {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  status: "Confirmed" | "Pending";
};

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
};

/* =========================================================
   TEMP MOCK DATA
   Replace later with fetched API data
========================================================= */
const MOCK_INVITES: Invite[] = [
  {
    id: "inv-001",
    title: "Pop Night Showcase",
    organizer: "Organizer: Manila Live",
    dateLabel: "Mar 12, 2026",
    timeLabel: "9:00 PM - 11:00 PM",
    venue: "Makati",
    fee: 12000,
    genre: "Pop",
    notes: "2-song set + short interview. Bring in-ear monitors if you have.",
  },
  {
    id: "inv-002",
    title: "OPM Indie Stage",
    organizer: "Organizer: QC Sounds",
    dateLabel: "Mar 18, 2026",
    timeLabel: "7:30 PM - 10:00 PM",
    venue: "Quezon City",
    fee: 9000,
    genre: "OPM",
    notes: "Soundcheck 5:00 PM. Backline available.",
  },
];

const MOCK_SCHEDULE: ScheduleItem[] = [
  {
    id: "sc-1",
    title: "Soundcheck • Pop Night Showcase",
    dateLabel: "Mar 12, 2026",
    timeLabel: "6:30 PM",
    venue: "Makati",
    status: "Confirmed",
  },
  {
    id: "sc-2",
    title: "Gig • Pop Night Showcase",
    dateLabel: "Mar 12, 2026",
    timeLabel: "9:00 PM",
    venue: "Makati",
    status: "Confirmed",
  },
  {
    id: "sc-3",
    title: "Inquiry • Organizer Call",
    dateLabel: "Mar 13, 2026",
    timeLabel: "2:00 PM",
    venue: "Online",
    status: "Pending",
  },
];

const MOCK_REVIEWS: Review[] = [
  {
    id: "rv-1",
    name: "Organizer: Manila Live",
    rating: 5,
    comment: "Great stage presence and punctual. Crowd loved the set.",
  },
  {
    id: "rv-2",
    name: "Organizer: QC Sounds",
    rating: 4.6,
    comment: "Solid vocals and smooth transitions. Easy to coordinate with.",
  },
];

/* =========================================================
   SMALL COMPONENTS
========================================================= */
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
        "flex items-center justify-between rounded-xl px-3 py-2 text-sm text-zinc-300 transition hover:bg-zinc-900",
        active && "bg-zinc-900 text-zinc-100"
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
      className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 transition hover:bg-zinc-900"
    >
      <span className="text-zinc-400">{icon}</span>
      {label}
    </Link>
  );
}

/* =========================================================
   PAGE
========================================================= */
export default function ArtistDashboardPage() {
  const [invites, setInvites] = useState<Invite[]>(MOCK_INVITES);

  // Later this should come from actual profile data
  const profileCompletion = 78;

  const stats = useMemo(() => {
    const upcoming = MOCK_SCHEDULE.filter(
      (item) => item.status === "Confirmed"
    ).length;

    const newInvites = invites.length;
    const earningsMonth = 34000;
    const followers = 1240;

    return {
      upcoming,
      newInvites,
      earningsMonth,
      followers,
    };
  }, [invites]);

  const handleAcceptInvite = (inviteId: string) => {
    // Later: call your backend API here
    setInvites((prev) => prev.filter((invite) => invite.id !== inviteId));
  };

  const handleDeclineInvite = (inviteId: string) => {
    // Later: call your backend API here
    setInvites((prev) => prev.filter((invite) => invite.id !== inviteId));
  };

  const handleLogout = () => {
    // Replace with your real logout logic
    // Example:
    // localStorage.removeItem("token");
    // router.push("/login");
    alert("Connect your logout logic here.");
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-6 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-900">
                <Music className="h-5 w-5" />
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
                href="/artist/dashboard"
                label="Dashboard"
                icon={<LayoutDashboard className="h-4 w-4" />}
                active
              />
              <SidebarLink
                href="/artist/profile"
                label="My Profile"
                icon={<UserCircle2 className="h-4 w-4" />}
              />
              <SidebarLink
                href="/artist/gigs"
                label="My Gigs"
                icon={<CalendarDays className="h-4 w-4" />}
              />
              <SidebarLink
                href="/artist/messages"
                label="Messages"
                icon={<MessageSquare className="h-4 w-4" />}
              />
              <SidebarLink
                href="/artist/reviews"
                label="Reviews"
                icon={<Star className="h-4 w-4" />}
              />
              <SidebarLink
                href="/artist/settings"
                label="Settings"
                icon={<Settings className="h-4 w-4" />}
              />
            </nav>

            <Separator className="my-4 bg-zinc-800" />

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3">
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-blue-400" />
                <p className="text-xs text-zinc-300">Artist verification</p>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                Add gig history and social/performance links to build trust.
              </p>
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

        {/* MAIN */}
        <main className="flex-1">
          {/* Header */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-zinc-400">
                  Artist Portal
                </p>
                <h1 className="mt-1 text-2xl font-semibold">
                  Welcome back, Ace 🎤
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Track invitations, upcoming gigs, and your performance growth.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button className="bg-zinc-100 text-zinc-900 hover:bg-zinc-200">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Boost Profile
                </Button>

                <Button
                  variant="outline"
                  className="border-zinc-800 bg-transparent hover:bg-zinc-900"
                >
                  <UserCircle2 className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Upcoming gigs"
              value={String(stats.upcoming)}
              sub="Confirmed schedule"
              icon={<CalendarDays className="h-5 w-5" />}
            />

            <StatCard
              label="New invites"
              value={String(stats.newInvites)}
              sub="Needs your action"
              icon={<Bell className="h-5 w-5" />}
            />

            <StatCard
              label="Earnings (month)"
              value={`₱${stats.earningsMonth.toLocaleString()}`}
              sub="Estimated total"
              icon={<DollarSign className="h-5 w-5" />}
            />

            <StatCard
              label="Followers"
              value={stats.followers.toLocaleString()}
              sub="Audience growth"
              icon={<Users className="h-5 w-5" />}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {/* Invitations */}
            <Card className="border-zinc-800 bg-zinc-950/60 lg:col-span-2">
              <CardContent className="p-5">
                <SectionTitle
                  title="Gig invitations"
                  right={
                    <Link
                      href="/artist/gigs"
                      className="text-xs text-zinc-400 hover:text-zinc-200"
                    >
                      View gigs
                    </Link>
                  }
                />

                <Separator className="my-4 bg-zinc-800" />

                {invites.length === 0 ? (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                    <p className="text-sm text-zinc-300">
                      No new invites right now.
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Keep your profile updated so organizers can discover you.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {invites.map((invite) => (
                      <div
                        key={invite.id}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4"
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-semibold text-zinc-100">
                                {invite.title}
                              </p>

                              <Badge className="border border-zinc-800 bg-zinc-900 text-zinc-200">
                                {invite.genre}
                              </Badge>

                              <Badge className="border border-emerald-800 bg-emerald-950 text-emerald-300">
                                ₱{invite.fee.toLocaleString()}
                              </Badge>
                            </div>

                            <p className="mt-1 text-xs text-zinc-400">
                              {invite.organizer}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-300">
                              <span className="inline-flex items-center gap-1">
                                <CalendarDays className="h-4 w-4 text-zinc-500" />
                                {invite.dateLabel}
                              </span>

                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-4 w-4 text-zinc-500" />
                                {invite.timeLabel}
                              </span>

                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-4 w-4 text-zinc-500" />
                                {invite.venue}
                              </span>
                            </div>

                            {invite.notes ? (
                              <p className="mt-3 text-xs text-zinc-400">
                                <span className="text-zinc-300">Notes:</span>{" "}
                                {invite.notes}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex gap-2 md:flex-col">
                            <Button
                              className="bg-emerald-500 text-white hover:bg-emerald-400"
                              onClick={() => handleAcceptInvite(invite.id)}
                            >
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Accept
                            </Button>

                            <Button
                              variant="outline"
                              className="border-zinc-700 bg-transparent text-zinc-200 hover:bg-zinc-800"
                              onClick={() => handleDeclineInvite(invite.id)}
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

            {/* Right Side */}
            <div className="space-y-6">
              {/* Profile Completion */}
              <Card className="border-zinc-800 bg-zinc-950/60">
                <CardContent className="p-5">
                  <SectionTitle title="Profile completeness" />
                  <Separator className="my-4 bg-zinc-800" />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-zinc-300">Completion</p>
                      <p className="text-sm font-semibold text-zinc-100">
                        {profileCompletion}%
                      </p>
                    </div>

                    <Progress value={profileCompletion} />

                    <p className="text-xs text-zinc-500">
                      Add banner photo, genre tags, portfolio links, and gig
                      history to improve visibility.
                    </p>

                    <Button
                      variant="outline"
                      className="w-full border-zinc-800 bg-transparent hover:bg-zinc-900"
                    >
                      Complete Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Upcoming Schedule */}
              <Card className="border-zinc-800 bg-zinc-950/60">
                <CardContent className="p-5">
                  <SectionTitle title="Upcoming schedule" />
                  <Separator className="my-4 bg-zinc-800" />

                  <div className="space-y-3">
                    {MOCK_SCHEDULE.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-zinc-100">
                              {item.title}
                            </p>
                            <p className="mt-1 text-xs text-zinc-400">
                              {item.dateLabel} • {item.timeLabel}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500">
                              {item.venue}
                            </p>
                          </div>

                          <Badge
                            className={cn(
                              "border",
                              item.status === "Confirmed"
                                ? "border-emerald-800 bg-emerald-950 text-emerald-300"
                                : "border-zinc-700 bg-zinc-900 text-zinc-200"
                            )}
                          >
                            {item.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    className="mt-4 w-full border-zinc-800 bg-transparent hover:bg-zinc-900"
                  >
                    View Calendar
                  </Button>
                </CardContent>
              </Card>

              {/* Reviews */}
              <Card className="border-zinc-800 bg-zinc-950/60">
                <CardContent className="p-5">
                  <SectionTitle title="Recent reviews" />
                  <Separator className="my-4 bg-zinc-800" />

                  <div className="space-y-3">
                    {MOCK_REVIEWS.map((review) => (
                      <div
                        key={review.id}
                        className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-zinc-100">
                            {review.name}
                          </p>

                          <div className="inline-flex items-center gap-1 text-xs text-zinc-300">
                            <Star className="h-4 w-4 text-yellow-400" />
                            {review.rating.toFixed(1)}
                          </div>
                        </div>

                        <p className="mt-2 text-xs text-zinc-400">
                          {review.comment}
                        </p>
                      </div>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    className="mt-4 w-full border-zinc-800 bg-transparent hover:bg-zinc-900"
                  >
                    View All Reviews
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Mobile Quick Nav */}
          <div className="mt-6 md:hidden">
            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-4">
                <p className="text-xs text-zinc-400">Quick navigation</p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <MobileNav
                    href="/artist/profile"
                    label="Profile"
                    icon={<UserCircle2 className="h-4 w-4" />}
                  />
                  <MobileNav
                    href="/artist/gigs"
                    label="Gigs"
                    icon={<CalendarDays className="h-4 w-4" />}
                  />
                  <MobileNav
                    href="/artist/messages"
                    label="Messages"
                    icon={<MessageSquare className="h-4 w-4" />}
                  />
                  <MobileNav
                    href="/artist/reviews"
                    label="Reviews"
                    icon={<Star className="h-4 w-4" />}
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