"use client";

import React, { memo, useState } from "react";
import Link from "next/link";

/* ================================
   TYPES
================================ */

export interface Gig {
  id: number;
  title: string;
  image: string;
  description?: string;
}

export interface Artist {
  id: number;
  name: string;
  genre: string;
  image: string;
  performanceTime?: string;
  role?: "Artist" | "Sessionist"; // added (optional)
}

/* ================================
   DATA (mock only)
================================ */

const artists: Artist[] = [
  {
    id: 1,
    name: "Billie Eilish",
    genre: "Pop / Alternative",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400",
    performanceTime: "8:00 PM",
    role: "Artist",
  },
  {
    id: 2,
    name: "Ben & Ben",
    genre: "Indie Folk",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400",
    performanceTime: "9:30 PM",
    role: "Sessionist",
  },
  {
    id: 3,
    name: "Sugarcane",
    genre: "R&B / Soul",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400",
    performanceTime: "11:00 PM",
    role: "Artist",
  },
];

const gigs: Gig[] = [
  {
    id: 1,
    title: "Billy Revillame",
    description: "Capturing individuality",
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400",
  },
  {
    id: 2,
    title: "Sugar Moroon",
    description: "Color exploration",
    image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400",
  },
  {
    id: 3,
    title: "Creative Portrait",
    description: "Digital age art",
    image: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400",
  },
  {
    id: 4,
    title: "Billy Revillame",
    description: "Capturing individuality",
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400",
  },
  {
    id: 5,
    title: "Sugar Moroon",
    description: "Color exploration",
    image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400",
  },
  {
    id: 6,
    title: "Creative Portrait",
    description: "Digital age art",
    image: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400",
  },
];
const sessionists: Artist[] = [
  {
    id: 101,
    name: "Ari K.",
    genre: "Guitarist",
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400",
    performanceTime: "9:00 PM",
    role: "Sessionist",
  },
  {
    id: 102,
    name: "Marco Beats",
    genre: "Drummer",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
    performanceTime: "9:30 PM",
    role: "Sessionist",
  },
  {
    id: 103,
    name: "Lia Keys",
    genre: "Keyboardist",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400",
    performanceTime: "10:00 PM",
    role: "Sessionist",
  },
];

/* ================================
   GIG CARD
================================ */

const GigCard = memo(({ gig }: { gig: Gig }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <article className="group cursor-pointer">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
        <img
          src={gig.image}
          alt={gig.title}
          onLoad={() => setLoaded(true)}
          className={[
            "h-full w-full object-cover transition duration-500 group-hover:scale-105",
            loaded ? "opacity-100" : "opacity-0",
          ].join(" ")}
        />

        {!loaded && (
          <div className="absolute inset-0 animate-pulse bg-zinc-900" />
        )}

        <div className="absolute bottom-0 w-full bg-linear-to-t from-black/85 to-transparent p-4">
          <h3 className="text-sm font-bold uppercase tracking-wide">
            {gig.title}
          </h3>
          {gig.description && (
            <p className="mt-1 text-xs text-zinc-300">{gig.description}</p>
          )}
        </div>
      </div>
    </article>
  );
});
GigCard.displayName = "GigCard";

/* ================================
   ARTIST ICON (SMALL) + ROLE BOX
================================ */

const ArtistChip = memo(({ artist }: { artist: Artist }) => {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-2">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 overflow-hidden rounded-full border border-zinc-700">
          <img
            src={artist.image}
            alt={artist.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-semibold">{artist.name}</div>
          <div className="truncate text-[10px] text-zinc-400">
            {artist.genre}
          </div>
          {artist.performanceTime && (
            <div className="mt-0.5 text-[10px] text-purple-300">
              ⏰ {artist.performanceTime}
            </div>
          )}
        </div>
      </div>

      {/* Role box (Sessionist under icons like a box) */}
      <div className="mt-3 inline-flex rounded-xl border border-zinc-800 bg-black/40 px-3 py-1 text-[10px] text-zinc-200">
        {artist.role ?? "Sessionist"}
      </div>
    </div>
  );
});
ArtistChip.displayName = "ArtistChip";

/* ================================
   MAIN LAYOUT (ONE CARD CONTENT)
   - Featured gigs left
   - Performing artists RIGHT side
================================ */

export default function FeaturedGigsAndArtists() {
  return (
    <section className="min-h-screen bg-black p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">
        {/* ONE WRAPPER CARD */}
        <div className="rounded-3xl border border-zinc-800 bg-zinc-950/40 p-6 md:p-8">
          <div className="flex flex-col gap-8 lg:flex-row">
            {/* LEFT — FEATURED GIGS */}
            <div className="flex-1">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold md:text-3xl">
                    Featured Gigs
                  </h2>
                  <p className="mt-2 text-sm text-zinc-400">
                    Curated gigs you can book fast — clean cards, clear info.
                  </p>
                </div>
                <Link
                  href="/eventsp"
                  className="rounded-full border border-zinc-800 px-4 py-4 underline text-xs font-medium text-white-600 hover:bg-zinc-800"
                >
                  View All Gigs
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {gigs.map((gig) => (
                  <GigCard key={gig.id} gig={gig} />
                ))}
              </div>
            </div>

            {/* RIGHT — PERFORMING ARTISTS (boxed + smaller icons) */}
            <aside className="lg:w-[320px]">
              <div className="sticky top-24">
                <div className="mb-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-bold font-red-600">
                      Performing Artists
                    </h3>
                    <Link
                      href="/artists"
                      className="rounded-full border border-zinc-800 px-4 py-4 underline text-xs font-medium text-white-600 hover:bg-zinc-800"
                    >
                      View All Artist
                    </Link>
                  </div>
                  <p className="mt-2 text-xs text-zinc-400">
                    Find your Favorite Artist Here!
                  </p>
                </div>

                <div className="grid gap-3">
                  {artists.map((artist) => (
                    <ArtistChip key={artist.id} artist={artist} />
                  ))}
                </div>
                {/* SESSIONISTS SECTION */}
                <div className="mt-8">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-bold">Sessionists</h3>

                    {/* View all (placeholder for now) */}
                    <Link href="/sessionists">
                    <button className="rounded-full border border-zinc-800 px-4 py-2 text-xs underline hover:bg-zinc-800">
                      View All
                    </button>
                    </Link>
                  </div>

                  <div className="grid gap-3">
                    {sessionists.map((s) => (
                      <ArtistChip key={s.id} artist={s} />
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
