"use client";

import Link from "next/link";
import { Menu, Ticket } from "lucide-react";
import { useState } from "react";
import { hr } from "date-fns/locale";

const nav = [
  
  { label: "Sign up", href: "signup" },
  { label: "Sign in", href: "login" }
];
const navlink= [
  { label: "Home", href: "/" },
  { label: "Sign In", href: "/login" },
  { label: "Sign Up", href: "/signup" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60  bg-black backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-linear-to-br from-red-500 to-red-600 justify-center flex items-center">1</div>
          <div className="leading-tight">
            <div className="text-sm text-white font-semibold">IMAGINATION</div>
{/*             <div className="text-xs text-muted-foreground">Events</div>
*/}          </div>
        </Link>

        <nav className="hidden ml-180 gap-6 rounded-2xl font-semibold md:flex">
          {nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="text-sm text-white hover:text-red-500"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="/signup"
            className="hidden items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 md:inline-flex"
          >
            <Ticket className="h-4 w-4 text-red-500"  />
            Get Tickets
          </a>

          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background md:hidden">
          <div className="mx-auto max-w-6xl px-4 py-3">
            <div className="flex flex-col gap-3">
              {nav.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  className="text-sm text-muted-foreground hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  {n.label}
                </a>
              ))}
              <a
                href="#tickets"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                onClick={() => setOpen(false)}
              >
                <Ticket className="h-4 w-4" />
                Get Tickets
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
