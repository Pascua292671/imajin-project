"use client";

import Link from "next/link";
import { MapPin, Music2, Phone, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type Sessionist = {
  id: number;
  Full_name?: string;
  Stage_Name?: string;
  username: string;
  phone_no?: string;
  city?: string;
  barangay?: string;
  genre?: string;
  instruments?: string;
  talent_fee?: string | number;
  bio?: string;
  profile_image_url?: string;
};

export function SessionistCard({ sessionist }: { sessionist: Sessionist }) {
  const displayName =
    sessionist.Stage_Name || sessionist.Full_name || sessionist.username;

  const location = [sessionist.barangay, sessionist.city].filter(Boolean).join(", ");

  return (
    <Card className="overflow-hidden rounded-[24px] border-white/10 bg-[#0b0b0b] text-white">
      <CardContent className="p-0">
        <div className="h-20 bg-linear-to-r from-white/8 to-white/2" />
        <div className="-mt-10 p-5">
          <div className="flex items-start gap-4">
            {sessionist.profile_image_url ? (
              <img
                src={sessionist.profile_image_url}
                alt={displayName}
                className="h-20 w-20 rounded-full border-4 border-black object-cover"
              />
            ) : (
              <div className="h-20 w-20 rounded-full border-4 border-black bg-white/10" />
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="truncate text-lg font-semibold">{displayName}</h3>
                  <p className="text-sm text-white/55">@{sessionist.username}</p>
                </div>

                <Link
                  href={`/sessionist/${sessionist.username}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/4 px-3 py-2 text-xs text-white transition hover:bg-white/[0.08]"
                >
                  View
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-4 grid gap-3">
                <InfoRow icon={<Music2 className="h-4 w-4" />} text={sessionist.genre || "Genre not set"} />
                <InfoRow icon={<Music2 className="h-4 w-4" />} text={sessionist.instruments || "Instruments not set"} />
                <InfoRow icon={<MapPin className="h-4 w-4" />} text={location || "Location not set"} />
                <InfoRow icon={<Phone className="h-4 w-4" />} text={sessionist.phone_no || "Phone not set"} />
              </div>

              <p className="mt-4 line-clamp-3 text-sm leading-6 text-white/65">
                {sessionist.bio || "No bio added yet."}
              </p>

              <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.25em] text-white/40">
                  Talent Fee
                </p>
                <p className="mt-1 text-lg font-semibold">
                  {sessionist.talent_fee ? `₱${sessionist.talent_fee}` : "Not set"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm text-white/65">
      <span className="text-white/45">{icon}</span>
      <span>{text}</span>
    </div>
  );
}