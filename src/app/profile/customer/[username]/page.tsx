"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  Link2,
  Loader2,
  MapPin,
  UserCircle2,
} from "lucide-react";

import { getPublicCustomerProfile } from "@/lib/publicProfileApi";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type CustomerProfile = {
  id?: string | number;
  full_name?: string;
  username?: string;
  email?: string;
  phone?: string;
  nickname?: string;
  bio?: string;
  city?: string;
  barangay?: string;
  preferred_genre?: string;
  timezone?: string;
  profile_image_url?: string;
  cover_image_url?: string;
};

export default function PublicCustomerPage() {
  const params = useParams();
  const username = String(params.username || "").trim();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!username) {
        setError("Missing customer username");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      const res = await getPublicCustomerProfile(username);

      if (!mounted) return;

      if (!res.ok) {
        setError(res.data?.message || "Failed to load customer profile");
        setProfile(null);
        setLoading(false);
        return;
      }

      setProfile(res.data?.profile ?? null);
      setLoading(false);
    }

    load();

    return () => {
      mounted = false;
    };
  }, [username]);

  const displayName = useMemo(() => {
    if (!profile) return "Customer";
    return profile.nickname || profile.full_name || "Customer";
  }, [profile]);

  const locationLabel = useMemo(() => {
    if (!profile) return "Not provided";
    return [profile.barangay, profile.city].filter(Boolean).join(", ") || "Not provided";
  }, [profile]);

  const initials = useMemo(() => {
    const source = profile?.nickname || profile?.full_name || "C";
    return (
      source
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join("") || "C"
    );
  }, [profile]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505] text-white">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-[#050505] px-4 py-8 text-white">
        <div className="mx-auto max-w-6xl">
          <Button
            asChild
            variant="outline"
            className="mb-6 border-white/10 bg-white/5 text-white hover:bg-white/10"
          >
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>

          <Card className="border-white/10 bg-[#0b0b0b] text-white">
            <CardContent className="flex min-h-55 items-center justify-center p-6 text-center text-white/70">
              {error || "Customer not found"}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] px-4 py-8 text-white md:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <Button
          asChild
          variant="outline"
          className="border-white/10 bg-white/5 text-white hover:bg-white/10"
        >
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>

        <Card className="overflow-hidden rounded-[30px] border-white/10 bg-[#0b0b0b] text-white">
          <CardContent className="p-0">
            <div className="h-52 bg-linear-to-r from-white/8 via-white/4 to-white/2">
              {profile.cover_image_url ? (
                <img
                  src={profile.cover_image_url}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>

            <div className="-mt-16 px-6 pb-8 md:px-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="flex items-end gap-4">
                  {profile.profile_image_url ? (
                    <img
                      src={profile.profile_image_url}
                      alt={displayName}
                      className="h-32 w-32 rounded-full border-4 border-[#050505] object-cover"
                    />
                  ) : (
                    <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-[#050505] bg-white/10 text-3xl font-bold text-white/80">
                      {initials}
                    </div>
                  )}

                  <div className="pb-1">
                    <h1 className="text-3xl font-bold md:text-4xl">{displayName}</h1>
                    <p className="mt-1 text-white/60">@{profile.username || "no-username"}</p>
                    <p className="mt-2 text-sm text-white/50">Customer</p>
                  </div>
                </div>

                <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/3 p-4">
                  <div className="grid gap-3 text-sm text-white/70">
                    <InfoRow icon={<MapPin className="h-4 w-4" />} label="Location" value={locationLabel} />
                    <InfoRow icon={<Heart className="h-4 w-4" />} label="Preferred Genre" value={profile.preferred_genre} />
                    <InfoRow icon={<UserCircle2 className="h-4 w-4" />} label="Timezone" value={profile.timezone} />
                  </div>
                </div>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
                <Card className="rounded-3xl border-white/10 bg-white/3 text-white">
                  <CardContent className="p-6">
                    <h2 className="text-xl font-semibold">About</h2>
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-white/70">
                      {profile.bio || "No bio added yet."}
                    </p>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      <InfoCard label="Full Name" value={profile.full_name} icon={<UserCircle2 className="h-4 w-4" />} />
                      <InfoCard label="Nickname" value={profile.nickname} icon={<UserCircle2 className="h-4 w-4" />} />
                      <InfoCard label="Location" value={locationLabel} icon={<MapPin className="h-4 w-4" />} />
                      <InfoCard label="Preferred Genre" value={profile.preferred_genre} icon={<Heart className="h-4 w-4" />} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-3xl border-white/10 bg-white/3 text-white">
                  <CardContent className="p-6">
                    <h2 className="text-xl font-semibold">Public Info</h2>

                    <div className="mt-5 space-y-3">
                      <InfoCard label="Username" value={profile.username ? `@${profile.username}` : "Not provided"} icon={<Link2 className="h-4 w-4" />} />
                      <InfoCard label="Timezone" value={profile.timezone} icon={<UserCircle2 className="h-4 w-4" />} />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-white/45">{icon}</div>
      <div>
        <p className="text-xs uppercase tracking-wider text-white/40">{label}</p>
        <p className="text-white">{value || "Not provided"}</p>
      </div>
    </div>
  );
}

function InfoCard({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="flex items-center gap-2 text-white/50">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-2 text-sm text-white">{value || "Not provided"}</p>
    </div>
  );
}