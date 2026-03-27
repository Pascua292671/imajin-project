"use client";

import Link from "next/link";
import type { Artist } from "@/lib/mockartist";

function StarsLine({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-zinc-300">
        <span className="text-zinc-400">RATINGS:</span>{" "}
        <span className="font-semibold text-white">{rating.toFixed(1)}</span>
        <span className="text-zinc-400">/5</span>
      </p>
      <div className="h-px flex-1 bg-zinc-800" />
    </div>
  );
}

export default function SessionistDetailsBody({
  sessionist,
  onBack,
}: {
  sessionist: Artist;
  onBack: () => void;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#0f0f16] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      {/* TOP ROW */}
      <div className="flex flex-col gap-3 border-b border-zinc-800 px-6 py-5 md:flex-row md:items-center md:justify-between">
        <button
          type="button"
          className="w-fit rounded-xl border border-zinc-800 bg-[#0b0b0f] px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-rose-500/40 hover:text-white"
        >
          + Add to Favorites
        </button>

        <div className="w-full md:w-[360px]">
          <StarsLine rating={sessionist.rating} />
        </div>
      </div>

      {/* BODY */}
      <div className="grid grid-cols-1 gap-6 px-6 py-6 md:grid-cols-12">
        {/* LEFT */}
        <div className="md:col-span-7">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-full border border-zinc-800 bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sessionist.avatarUrl}
                alt={sessionist.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                {sessionist.name}
              </h2>
              <p className="text-sm text-zinc-400">
                {sessionist.artistType} • {sessionist.availability}
              </p>
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-zinc-800 bg-[#0b0b0f] p-5">
            <p className="text-sm font-semibold text-white">About Me</p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {sessionist.bio}
            </p>

            <div className="mt-8" />

            <p className="text-sm font-semibold text-white">Recent Gigs</p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {sessionist.recentGigs.map((g, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-zinc-800 bg-[#0f0f16] p-4"
                >
                  <p className="text-sm font-semibold text-zinc-100">{g.title}</p>
                  <p className="mt-1 text-xs text-zinc-400">{g.venue}</p>
                  <p className="mt-2 text-xs text-zinc-500">{g.date}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="md:col-span-5">
          <div className="rounded-2xl border border-zinc-800 bg-[#0b0b0f] p-5">
            <p className="text-sm font-semibold text-white">Contact Me</p>
            <p className="mt-2 text-sm text-zinc-300">{sessionist.phone}</p>

            <div className="mt-5 h-px bg-zinc-800" />

            <p className="mt-5 text-sm font-semibold text-white">Genres</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {sessionist.genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-zinc-800 bg-[#0f0f16] px-3 py-1 text-xs text-zinc-200"
                >
                  {g}
                </span>
              ))}
            </div>

            <div className="mt-5 h-px bg-zinc-800" />

            <p className="mt-5 text-sm font-semibold text-white">Spotify Link</p>
            <a
              href={sessionist.spotifyUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block text-sm font-semibold text-rose-400 hover:text-rose-300"
            >
              Open Spotify →
            </a>

            <div className="mt-6 rounded-2xl border border-zinc-800 bg-[#0f0f16] p-4">
              <p className="text-xs uppercase tracking-widest text-zinc-400">Price Range</p>
              <p className="mt-1 text-base font-semibold text-white">
                ₱{sessionist.priceMin.toLocaleString()} - ₱{sessionist.priceMax.toLocaleString()}
              </p>
            </div>

            <div className="mt-9 flex justify-end">
              <Link
                href="/signup"
                className="rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-500 active:bg-rose-700"
              >
                BOOK SESSIONIST
              </Link>
            </div>

            <button
              type="button"
              onClick={onBack}
              className="mt-4 inline-block text-xs text-zinc-400 hover:text-zinc-200"
            >
              ← Back to Sessionists
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}