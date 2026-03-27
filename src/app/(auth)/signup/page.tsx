"use client";

import Link from "next/link";
import { ArrowRight, LogIn, Music2, Users, User, Building2, BadgeCheck } from "lucide-react";

type RoleCard = {
  title: string;
  tag: string;
  desc: string;
  bullets: string[];
  href: string;
  cta: string;
  Icon: any;
};

const roles: RoleCard[] = [
  {
    title: "Customer",
    tag: "Audience",
    desc: "Browse events, book tickets, follow favorite acts, and receive confirmations and updates in one place.",
    bullets: [
      "Fast registration & secure login",
      "Ticket purchase status & receipts",
      "Chat inquiries and notifications",
    ],
    href: "/signup/customer",
    cta: "Continue as Customer",
    Icon: User,
  },
  {
    title: "Organizers",
    tag: "Hosts",
    desc: "Create events, manage ticket inventory, book bands/sessionists, and track performance with analytics.",
    bullets: [
      "Booking management & scheduling",
      "Tickets sold/available dashboard",
      "Reports: trends, repeats, history",
    ],
    href: "/signup/organizer",
    cta: "Continue as Organizer",
    Icon: Building2,
  },
  {
    title: "Bands / Sessionists",
    tag: "Talent",
    desc: "Build a catalog, accept bookings, coordinate schedules, and keep clients updated from inquiry to performance.",
    bullets: [
      "Catalog/gallery for discovery",
      "Status updates & confirmations",
      "Client history & repeat tracking",
    ],
    href: "/signup/sessionist",
    cta: "Continue as Talent",
    Icon: Music2,
  },
  {
    title: "Artists",
    tag: "Creators",
    desc: "Publish profiles, showcase work, receive inquiries, and build credibility through moderated reviews.",
    bullets: [
      "Profile + portfolio presence",
      "Inquiry chat and confirmations",
      "Ratings reviewed by admin",
      "",
    ],
    href: "/signup/artist",
    cta: "Continue as Artist",
    Icon: BadgeCheck,
  },
];

function RoleCardUI({ r }: { r: RoleCard }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur">
      {/* top glow */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="absolute -top-24 left-10 h-48 w-48 rounded-full bg-red-500/15 blur-3xl" />
        <div className="absolute -bottom-24 right-10 h-48 w-48 rounded-full bg-red-500/10 blur-3xl" />
      </div>

      {/* header row */}
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-xl bg-red-500/15 ring-1 ring-red-500/25 flex items-center justify-center">
            <r.Icon className="h-5 w-5 text-red-300" />
          </div>
          <div>
            <p className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300">
              {r.tag}
            </p>
            <h3 className="mt-2 text-lg font-semibold text-white">{r.title}</h3>
          </div>
        </div>
      </div>

      <p className="relative mt-3 text-sm leading-relaxed text-zinc-300">
        {r.desc}
      </p>

      <ul className="relative mt-4 space-y-2 text-sm text-zinc-300">
        {r.bullets.map((b) => (
          <li key={b} className="flex items-start gap-2">
            <span className="mt-1 inline-block h-4 w-4 rounded-full border border-white/10 bg-white/5 items-center justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-red-300/80" />
            </span>
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <Link
        href={r.href}
        className="relative mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
      >
        {r.cta}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function SignUpHome() {
  return (
    <div className="min-h-screen bg-black">
      {/* subtle background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_25%_10%,rgba(239,68,68,0.18),transparent_55%),radial-gradient(900px_500px_at_75%_15%,rgba(255,255,255,0.06),transparent_60%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.2),rgba(0,0,0,0.95))]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-6 py-14">
        {/* top bar */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Choose your signup role
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-300">
              Create an account that matches how you use the platform — discover gigs,
              host events, offer talent, or publish artist profiles.
            </p>
          </div>

          <Link
            href="/login"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            <LogIn className="h-4 w-4" />
            Login
          </Link>
        </div>

        {/* cards */}
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {roles.map((r) => (
            <RoleCardUI key={r.href} r={r} />
          ))}
        </div>

        {/* mobile login */}
        <div className="mt-8 sm:hidden">
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white hover:bg-white/10"
          >
            <LogIn className="h-4 w-4" />
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}