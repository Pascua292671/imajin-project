"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Availability, Popularity, Genre, Artist } from "@/lib/mockartist";
import { mockSessionists } from "@/lib/mockSessionist";

/* =========================
   FILTER OPTIONS
========================= */
const GENRES: Genre[] = ["R&B", "Classic", "Pop", "OPM", "Rock", "Jazz"];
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

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <div className="flex items-center gap-2">
      <div className="flex">
        {Array.from({ length: full }).map((_, i) => (
          <span key={`f${i}`} className="text-rose-500">★</span>
        ))}
        {half && <span className="text-rose-500">☆</span>}
        {Array.from({ length: empty }).map((_, i) => (
          <span key={`e${i}`} className="text-zinc-600">★</span>
        ))}
      </div>
      <span className="text-xs text-zinc-300">{rating.toFixed(1)}/5</span>
    </div>
  );
}

function availabilityPill(a: Availability) {
  if (a === "Available") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-200";
  if (a === "Limited") return "border-amber-500/30 bg-amber-500/10 text-amber-200";
  return "border-zinc-700 bg-zinc-800/40 text-zinc-300";
}

export default function SessionistsPage() {
  const router = useRouter();

  const [draftSearch, setDraftSearch] = useState("");
  const [draftGenre, setDraftGenre] = useState<string>("any");
  const [draftPopularity, setDraftPopularity] = useState<string>("any");
  const [draftAvail, setDraftAvail] = useState<string>("any");
  const [draftPrice, setDraftPrice] =
    useState<(typeof PRICE_BUCKETS)[number]["value"]>("any");

  const [applied, setApplied] = useState({
    search: "",
    genre: "any",
    popularity: "any",
    availability: "any",
    price: "any" as (typeof PRICE_BUCKETS)[number]["value"],
  });

  const filtered = useMemo(() => {
    const [minP, maxP] =
      applied.price === "any"
        ? [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY]
        : applied.price.split("-").map(Number);

    const q = applied.search.trim().toLowerCase();

    return mockSessionists.filter((a) => {
      const haystack = [a.name, a.artistType, a.availability, a.popularity, a.genres.join(" ")].join(" ").toLowerCase();

      const okSearch = q === "" ? true : haystack.includes(q);
      const okGenre = applied.genre === "any" ? true : a.genres.includes(applied.genre as Genre);
      const okPop = applied.popularity === "any" ? true : a.popularity === (applied.popularity as Popularity);
      const okAvail = applied.availability === "any" ? true : a.availability === (applied.availability as Availability);
      const okPrice = a.priceMax >= minP && a.priceMin <= maxP;

      return okSearch && okGenre && okPop && okAvail && okPrice;
    });
  }, [applied]);

  function selectSessionist(id: string) {
    // ✅ THIS MUST MATCH YOUR APP ROUTE FOLDER NAME:
    router.push(`/sessionists/sessionistsdetailsp?sessionist=${id}`);
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto w-full max-w-7xl px-4 py-10">
        <div className="rounded-2xl border border-zinc-800 bg-[#0f0f16] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
          {/* Header */}
          <div className="border-b border-zinc-800 px-6 py-6">
            <p className="text-xs uppercase tracking-widest text-red-500">Discover</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              <span className="text-white">SESSIONISTS</span>
            </h1>

            {/* Filter Row */}
            <div className="mt-6 grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-2">
                <input
                  type="text"
                  value={draftSearch}
                  onChange={(e) => setDraftSearch(e.target.value)}
                  placeholder="Search sessionist..."
                  className="w-full rounded-xl border border-zinc-800 bg-[#0b0b0f] px-2 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-rose-500/60"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setApplied({
                        search: draftSearch,
                        genre: draftGenre,
                        popularity: draftPopularity,
                        availability: draftAvail,
                        price: draftPrice,
                      });
                    }
                  }}
                />
              </div>

              <select
                aria-label="Filter by genre"
                value={draftGenre}
                onChange={(e) => setDraftGenre(e.target.value)}
                className="col-span-12 md:col-span-2 rounded-xl border border-zinc-800 bg-[#0b0b0f] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-rose-500/60"
              >
                <option value="any">Genre</option>
                {GENRES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>

              <select
                aria-label="Filter by popularity"
                value={draftPopularity}
                onChange={(e) => setDraftPopularity(e.target.value)}
                className="col-span-12 md:col-span-2 rounded-xl border border-zinc-800 bg-[#0b0b0f] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-rose-500/60"
              >
                <option value="any">Popularity</option>
                {POPULARITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>

              <select
                aria-label="Filter by availability"
                value={draftAvail}
                onChange={(e) => setDraftAvail(e.target.value)}
                className="col-span-12 md:col-span-2 rounded-xl border border-zinc-800 bg-[#0b0b0f] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-rose-500/60"
              >
                <option value="any">Availability</option>
                {AVAIL.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>

              <select
                aria-label="Filter by price range"
                value={draftPrice}
                onChange={(e) => setDraftPrice(e.target.value as any)}
                className="col-span-12 md:col-span-2 rounded-xl border border-zinc-800 bg-[#0b0b0f] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-rose-500/60"
              >
                <option value="any">Price Range</option>
                {PRICE_BUCKETS.filter((p) => p.value !== "any").map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>

              <button
                onClick={() =>
                  setApplied({
                    search: draftSearch,
                    genre: draftGenre,
                    popularity: draftPopularity,
                    availability: draftAvail,
                    price: draftPrice,
                  })
                }
                className="col-span-12 md:col-span-1 md:col-start-12 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 active:bg-rose-700"
              >
                Apply
              </button>
            </div>
          </div>

          {/* Cards grid */}
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((s) => (
                <SessionistCard key={s.id} sessionist={s} onSelect={() => selectSessionist(s.id)} />
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="mt-10 rounded-2xl border border-zinc-800 bg-[#0b0b0f] p-6 text-center text-sm text-zinc-300">
                No sessionists match your filters.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SessionistCard({
  sessionist,
  onSelect,
}: {
  sessionist: Artist;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group text-left rounded-2xl border border-zinc-800 bg-[#0b0b0f] p-4 transition hover:border-rose-500/40 hover:shadow-[0_0_0_1px_rgba(244,63,94,0.15)]"
    >
      <div className="aspect-square w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sessionist.squarePhotoUrl}
          alt={sessionist.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-white">{sessionist.name}</h3>
            <p className="text-xs text-zinc-400">{sessionist.genres.join(" • ")}</p>
          </div>
          <span className={`rounded-full border px-2 py-1 text-[11px] ${availabilityPill(sessionist.availability)}`}>
            {sessionist.availability}
          </span>
        </div>

        <p className="text-sm text-zinc-200">
          <span className="text-zinc-400">Price: </span>
          {peso(sessionist.priceMin)} - {peso(sessionist.priceMax)}
        </p>

        <Stars rating={sessionist.rating} />
      </div>
    </button>
  );
}