"use client";

import { useEffect, useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { discoverSessionists } from "@/lib/discoverApi";
import { SessionistCard } from "@/components/discover/SessionistCard";

export default function SessionistsPage() {
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("");
  const [city, setCity] = useState("");

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const res = await discoverSessionists({ q, genre, city });

    if (!res.ok) {
      setError(res.data?.message || "Failed to load sessionists");
      setItems([]);
      setLoading(false);
      return;
    }

    setItems(res.data?.items || []);
    setError("");
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen bg-black px-4 py-8 text-white md:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Browse Sessionists</h1>
          <p className="mt-2 text-sm text-white/55">
            Find musicians by skill, instrument, genre, and location.
          </p>
        </div>

        <div className="grid gap-3 rounded-[24px] border border-white/10 bg-[#0b0b0b] p-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search sessionist, instrument, genre, city..."
                className="h-11 rounded-xl border-white/10 bg-black/40 pl-10 text-white placeholder:text-white/30"
              />
            </div>
          </div>

          <Input
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="Genre"
            className="h-11 rounded-xl border-white/10 bg-black/40 text-white placeholder:text-white/30"
          />

          <Input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="h-11 rounded-xl border-white/10 bg-black/40 text-white placeholder:text-white/30"
          />

          <button
            onClick={load}
            className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition hover:opacity-90 md:col-span-4 md:justify-self-end"
          >
            Search
          </button>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/3 px-4 py-8 text-center text-white/55">
              No sessionists found.
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {items.map((sessionist) => (
                <SessionistCard key={sessionist.id} sessionist={sessionist} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}