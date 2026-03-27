"use client";

import Link from "next/link";
import {
  type Artist,
  type Availability,
  type Popularity,
  type ArtistType,
  type Genre,
} from "@/lib/mockartist";
import Navbar from "@/components/landing/Header";

/* =========================
   FILTER OPTIONS
========================= */
const GENRES: Genre[] = ["R&B", "Classic", "Pop", "OPM", "Rock", "Jazz"];
const TYPES: ArtistType[] = ["Solo", "Band", "DJ" /* "Sessionist" */];
const POPULARITIES: Popularity[] = ["Rising", "Trending", "Top Rated"];
const AVAIL: Availability[] = ["Available", "Booked", "Limited"];

const PRICE_BUCKETS = [
  { label: "Any", value: "any" },
  { label: "₱0 - ₱5,000", value: "0-5000" },
  { label: "₱5,001 - ₱10,000", value: "5001-10000" },
  { label: "₱10,001 - ₱20,000", value: "10001-20000" },
  { label: "₱20,001+", value: "20001-9999999" },
] as const;

function peso(n: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(n);
}

function StarsLine({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-zinc-300">
        <span className="text-zinc-400">ARTIST RATINGS:</span>{" "}
        <span className="font-semibold text-white">{rating.toFixed(1)}</span>
        <span className="text-zinc-400">/5</span>
      </p>
      <div className="h-px flex-1 bg-zinc-800" />
    </div>
  );
}

export default function ArtistDetailsPanel({
  artist,
  onBack,
}: {
  artist: Artist;
  onBack?: () => void;
}) {
  return (
    <div className="flex-1 overflow-auto bg-black">
      <Navbar/>
      <div className="mx-auto max-w-6xl px-1 pt-4 pb-12">
        <div className="rounded-2xl border border-zinc-800 bg-[#0f0f16] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
          <div className="border-b border-zinc-800 px-6 py-6">
            <p className="text-xs uppercase tracking-widest text-red-500">
              Discover
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              <span className="text-white">ARTISTS Details Page</span>
            </h1>
          </div>

          {/* TOP ROW */}
          <div className="flex flex-col gap-3 border-b border-zinc-800 px-6 py-5 md:flex-row md:items-center md:justify-between">
            <button className="w-fit rounded-xl border border-zinc-800 bg-[#0b0b0f] px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-rose-500/40 hover:text-white">
              + Add to Favorites
            </button>

            <div className="w-full md:w-90">
              <StarsLine rating={artist.rating} />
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
                    src={artist.avatarUrl}
                    alt={artist.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div>
                  <h1 className="text-2xl font-semibold tracking-tight text-white">
                    {artist.name}
                  </h1>
                  <p className="text-sm text-zinc-400">
                    {artist.artistType} • {artist.availability}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-zinc-800 bg-[#0b0b0f] p-5">
                <p className="text-sm font-semibold text-white">About Me</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  {artist.bio}
                </p>

                <div className="mt-8" />

                <p className="text-sm font-semibold text-white">Recent Gigs</p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {artist.recentGigs.map((g, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-zinc-800 bg-[#0f0f16] p-4"
                    >
                      <p className="text-sm font-semibold text-zinc-100">
                        {g.title}
                      </p>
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
                <p className="mt-2 text-sm text-zinc-300">{artist.phone}</p>

                <div className="mt-5 h-px bg-zinc-800" />

                <p className="mt-5 text-sm font-semibold text-white">Genres</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {artist.genres.map((g) => (
                    <span
                      key={g}
                      className="rounded-full border border-zinc-800 bg-[#0f0f16] px-3 py-1 text-xs text-zinc-200"
                    >
                      {g}
                    </span>
                  ))}
                </div>

                <div className="mt-5 h-px bg-zinc-800" />

                <p className="mt-5 text-sm font-semibold text-white">
                  Spotify Link
                </p>
                <a
                  href={artist.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-sm font-semibold text-rose-400 hover:text-rose-300"
                >
                  Open Spotify →
                </a>

                <div className="mt-6 rounded-2xl border border-zinc-800 bg-[#0f0f16] p-4">
                  <p className="text-xs uppercase tracking-widest text-zinc-400">
                    Price Range
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    ₱{artist.priceMin.toLocaleString()} - ₱
                    {artist.priceMax.toLocaleString()}
                  </p>
                </div>

                <div className="mt-6 flex justify-end">
                  <button className="rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-500 active:bg-rose-700">
                    BOOK ARTIST
                  </button>
                </div>

                {onBack ? (
                  <button
                    type="button"
                    onClick={onBack}
                    className="mt-4 inline-block text-xs text-zinc-400 hover:text-zinc-200"
                  >
                    ← Back to Artists
                  </button>
                ) : (
                  <Link
                    href="/artists"
                    className="mt-4 inline-block text-xs text-zinc-400 hover:text-zinc-200"
                  >
                    ← Back to Artists
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}