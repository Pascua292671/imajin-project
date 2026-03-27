"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ArtistDetailsPanel from "@/components/dash/artist/ArtistDetailPage";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

type Artist = {
  id: string;
  stage_name?: string;
  name?: string;
  genre?: string;
  bio?: string;
  profile_image_url?: string | null;
  cover_image_url?: string | null;
  location?: string;
  [key: string]: unknown;
};

export default function ArtistDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const id = searchParams.get("artist");

  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError("Missing artist id in URL.");
      return;
    }

    const fetchArtist = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API_BASE}/artists/${id}`, {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error("Artist not found.");
        }

        const data = await res.json();

        setArtist(data);
      } catch (err) {
        setArtist(null);
        setError(err instanceof Error ? err.message : "Failed to load artist.");
      } finally {
        setLoading(false);
      }
    };

    fetchArtist();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] text-zinc-100 p-6">
        <p className="text-zinc-300">Loading artist details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#050505] text-zinc-100 p-6">
        <p className="text-zinc-300">{error}</p>
        <button
          onClick={() => router.push("/artists")}
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Artists
        </button>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="min-h-screen bg-[#050505] text-zinc-100 p-6">
        <p className="text-zinc-300">Artist not found.</p>
        <button
          onClick={() => router.push("/artists")}
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Artists
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-6">
      <ArtistDetailsPanel
        artist={artist}
        onBack={() => router.push("/artists")}
      />
    </div>
  );
}