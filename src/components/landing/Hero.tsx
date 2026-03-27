"use client";

import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative h-screen w-full overflow-hidden">

      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1600&q=80')",
        }}
      />

      {/* Dark Overlay + Vignette */}
      <div className="absolute inset-0 bg-black/70" />
      <div className="absolute inset-0 bg-linear-to-b from-black/40 via-transparent to-black/90" />

      {/* Content */}
      <div className="relative z-10 flex h-full items-center justify-center px-4">
        <div className="max-w-4xl text-center">

          {/* Small label */}
          <p className="mb-4 inline-block border border-red-600 px-3 py-1 text-xs tracking-widest text-red-500">
            METRO MANILA’S INDIE SCENE
          </p>
          
          {/* BIG TITLE */}
          <h1 className="text-5xl font-unbounded uppercase font-extrabold tracking-tight text-white md:text-9xl lg:text-8xl">
  Discover
  <br />
  <span className="text-red-600">Imajination</span>
</h1>

          {/* Subtitle */}
          <p className="mx-auto mt-3 max-w-xl text-sm text-gray-300 md:text-base">
            Your gateway to the underground. Find indie gigs, book tickets,
            and support local artists.
          </p>

          {/* Buttons */}
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">

            <Link
              href="/events"
              className="rounded bg-red-600 px-8 py-3 text-sm font-semibold uppercase tracking-wide text-white hover:bg-red-700"
            >
              Explore Events
            </Link>

            <Link
              href="/login"
              className="rounded border border-white px-8 py-3 text-sm font-semibold uppercase tracking-wide text-white hover:bg-white hover:text-black"
            >
              Sign In
            </Link>

          </div>
        </div>
      </div>
    </section>
  );
}