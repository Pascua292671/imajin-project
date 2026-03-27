"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Artist } from "@/lib/mockartist";
import { mockSessionists } from "@/lib/mockSessionist";
import SessionistDetailsBody from "@/components/dash/sessionist/SessionistDetailsBody";

export default function SessionistDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const id = searchParams.get("sessionist");

  const sessionist = useMemo(() => {
    if (!id) return null;
    return mockSessionists.find((s: Artist) => s.id === id) ?? null;
  }, [id]);

  if (!id) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] text-zinc-100 p-6">
        <p className="text-zinc-300">Missing sessionist id in URL.</p>
        <button
          onClick={() => router.push("/sessionists")}
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Sessionists
        </button>
      </div>
    );
  }

  if (!sessionist) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] text-zinc-100 p-6">
        <p className="text-zinc-300">Sessionist not found for id: {id}</p>
        <button
          onClick={() => router.push("/sessionists")}
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Sessionists
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto w-full max-w-7xl px-4 py-10">
        <SessionistDetailsBody
          sessionist={sessionist}
          onBack={() => router.push("/sessionists")}
        />
      </div>
    </div>
  );
}