"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Globe,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  UserCircle2,
} from "lucide-react";

import { getPublicOrganizerProfile } from "@/lib/publicProfileApi";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type OrganizerProfile = {
  id?: string | number;
  full_name?: string;
  username?: string;
  email?: string;
  phone?: string;
  organizer_name?: string;
  company_name?: string;
  bio?: string;
  city?: string;
  barangay?: string;
  business_email?: string;
  business_phone?: string;
  street_address?: string;
  facebook_url?: string;
  instagram_url?: string;
  website_url?: string;
  profile_image_url?: string;
  cover_image_url?: string;
};

export default function PublicOrganizerPage() {
  const params = useParams();
  const username = String(params.username || "").trim();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<OrganizerProfile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!username) {
        setError("Missing organizer username");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      const res = await getPublicOrganizerProfile(username);

      if (!mounted) return;

      if (!res.ok) {
        setError(res.data?.message || "Failed to load organizer profile");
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
    if (!profile) return "Organizer";
    return (
      profile.organizer_name ||
      profile.company_name ||
      profile.full_name ||
      "Organizer"
    );
  }, [profile]);

  const locationLabel = useMemo(() => {
    if (!profile) return "Not provided";
    return [profile.barangay, profile.city].filter(Boolean).join(", ") || "Not provided";
  }, [profile]);

  const imageUrl = profile?.profile_image_url || "";

  const initials = useMemo(() => {
    const source =
      profile?.organizer_name ||
      profile?.company_name ||
      profile?.full_name ||
      "O";

    return source
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("") || "O";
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
        <div className="mx-auto max-w-5xl">
          <Button
            asChild
            variant="outline"
            className="mb-6 border-white/10 bg-white/5 text-white hover:bg-white/10"
          >
            <Link href="/dashboard/organizer">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>

          <Card className="border-white/10 bg-[#0b0b0b] text-white">
            <CardContent className="flex min-h-55 items-center justify-center p-6 text-center text-white/70">
              {error || "Organizer not found"}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] px-4 py-8 text-white md:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            asChild
            variant="outline"
            className="border-white/10 bg-white/5 text-white hover:bg-white/10"
          >
            <Link href="/dashboard/organizer">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
        </div>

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
                  {imageUrl ? (
                    <img
                      src={imageUrl}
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
                    <p className="mt-1 text-white/60">
                      @{profile.username || "no-username"}
                    </p>
                    <p className="mt-2 text-sm text-white/50">Organizer</p>
                  </div>
                </div>

                <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/3 p-4">
                  <div className="grid gap-3 text-sm text-white/70">
                    <div className="flex items-start gap-3">
                      <Building2 className="mt-0.5 h-4 w-4 text-white/45" />
                      <div>
                        <p className="text-xs uppercase tracking-wider text-white/40">
                          Company
                        </p>
                        <p className="text-white">{profile.company_name || "Not provided"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 text-white/45" />
                      <div>
                        <p className="text-xs uppercase tracking-wider text-white/40">
                          Location
                        </p>
                        <p className="text-white">{locationLabel}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-4 w-4 text-white/45" />
                      <div>
                        <p className="text-xs uppercase tracking-wider text-white/40">
                          Business Email
                        </p>
                        <p className="break-all text-white">
                          {profile.business_email || profile.email || "Not provided"}
                        </p>
                      </div>
                    </div>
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
                      <Info
                        label="Representative"
                        value={profile.full_name}
                        icon={<Building2 className="h-4 w-4" />}
                      />
                      <Info
                        label="Organizer Name"
                        value={profile.organizer_name}
                        icon={<UserCircle2 className="h-4 w-4" />}
                      />
                      <Info
                        label="Company"
                        value={profile.company_name}
                        icon={<Building2 className="h-4 w-4" />}
                      />
                      <Info
                        label="Location"
                        value={locationLabel}
                        icon={<MapPin className="h-4 w-4" />}
                      />
                      <Info
                        label="Street Address"
                        value={profile.street_address}
                        icon={<MapPin className="h-4 w-4" />}
                      />
                      <Info
                        label="Phone"
                        value={profile.business_phone || profile.phone}
                        icon={<Phone className="h-4 w-4" />}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-3xl border-white/10 bg-white/3 text-white">
                  <CardContent className="p-6">
                    <h2 className="text-xl font-semibold">Links & Contact</h2>

                    <div className="mt-5 space-y-3">
                      <ProfileLink label="Facebook" href={profile.facebook_url} />
                      <ProfileLink label="Instagram" href={profile.instagram_url} />
                      <ProfileLink label="Website" href={profile.website_url} />
                    </div>

                    <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-4">
                      <div className="flex items-start gap-3">
                        <Mail className="mt-0.5 h-4 w-4 text-white/45" />
                        <div>
                          <p className="text-xs uppercase tracking-wider text-white/40">
                            Business Email
                          </p>
                          <p className="break-all text-sm text-white">
                            {profile.business_email || profile.email || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-start gap-3">
                        <Phone className="mt-0.5 h-4 w-4 text-white/45" />
                        <div>
                          <p className="text-xs uppercase tracking-wider text-white/40">
                            Business Phone
                          </p>
                          <p className="text-sm text-white">
                            {profile.business_phone || profile.phone || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-start gap-3">
                        <Globe className="mt-0.5 h-4 w-4 text-white/45" />
                        <div>
                          <p className="text-xs uppercase tracking-wider text-white/40">
                            Username
                          </p>
                          <p className="text-sm text-white">
                            @{profile.username || "no-username"}
                          </p>
                        </div>
                      </div>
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

function Info({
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

function ProfileLink({ label, href }: { label: string; href?: string }) {
  if (!href) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/40">
        <Link2 className="h-4 w-4" />
        {label}: Not provided
      </div>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white transition hover:bg-white/5"
    >
      <Link2 className="h-4 w-4" />
      {label}
    </a>
  );
}