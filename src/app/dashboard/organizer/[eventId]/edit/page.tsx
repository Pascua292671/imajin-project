"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  Clock3,
  FileText,
  ImagePlus,
  Loader2,
  MapPin,
  Music,
  Save,
  Type,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

const GENRES = [
  "R&B",
  "Classical",
  "Pop",
  "OPM",
  "Rock",
  "Jazz",
  "Hip-Hop",
  "Electronic",
  "Live Event",
] as const;

type EventStatus = "draft" | "published" | "unpublished";

type EventDetails = {
  id: string;
  title: string;
  genre: string | null;
  poster_url: string | null;
  location: string | null;
  description: string | null;
  time_text: string | null;
  event_date: string | null;
  status: EventStatus;
  artists: string[];
};

export default function OrganizerEditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.eventId as string;

  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [location, setLocation] = useState("");
  const [timeText, setTimeText] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [description, setDescription] = useState("");
  const [artistsInput, setArtistsInput] = useState("");
  const [poster, setPoster] = useState<File | null>(null);
  const [existingPosterUrl, setExistingPosterUrl] = useState<string | null>(null);

  const parsedArtists = useMemo(() => {
    return artistsInput
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
  }, [artistsInput]);

  useEffect(() => {
    async function loadEvent() {
      try {
        setLoading(true);

        const res = await fetch(`${API_BASE}/api/events/${eventId}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await res.json().catch(() => null);

        if (!res.ok || !data) {
          throw new Error(data?.message || "Failed to load event");
        }

        const event: EventDetails = {
          id: data.id,
          title: data.title ?? "",
          genre: data.genre ?? "",
          poster_url: data.poster_url ?? null,
          location: data.location ?? "",
          description: data.description ?? "",
          time_text: data.time_text ?? "",
          event_date: data.event_date ?? "",
          status: data.status ?? "draft",
          artists: Array.isArray(data.artists) ? data.artists : [],
        };

        setTitle(event.title);
        setGenre(event.genre ?? "");
        setLocation(event.location ?? "");
        setTimeText(event.time_text ?? "");
        setEventDate(event.event_date ?? "");
        setDescription(event.description ?? "");
        setArtistsInput(event.artists.join(", "));
        setExistingPosterUrl(event.poster_url);
      } catch (e: any) {
        toast.error(e?.message || "Failed to load event");
      } finally {
        setLoading(false);
      }
    }

    if (eventId) {
      loadEvent();
    }
  }, [eventId]);

  function onPosterChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setPoster(file);
  }

  async function handleSave(status: EventStatus) {
    try {
      if (status === "published") setPublishing(true);
      else setSavingDraft(true);

      const formData = new FormData();
      formData.append("title", title);
      formData.append("genre", genre);
      formData.append("location", location);
      formData.append("time_text", timeText);
      formData.append("event_date", eventDate);
      formData.append("description", description);
      formData.append("artists", JSON.stringify(parsedArtists));
      formData.append("status", status);

      if (poster) {
        formData.append("poster", poster);
      }

      const res = await fetch(`${API_BASE}/api/events/${eventId}`, {
        method: "PATCH",
        credentials: "include",
        body: formData,
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to update event");
      }

      if (status === "published") {
        toast.success("Event updated.");
        router.push(`/dashboard/organizer/${eventId}/tier`);
        return;
      }

      toast.success("Draft updated.");
      router.push("/dashboard/organizer");
    } catch (e: any) {
      toast.error(e?.message || "Failed to update event");
    } finally {
      setSavingDraft(false);
      setPublishing(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
        <div className="mx-auto max-w-5xl px-4 py-8">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6">
            <p className="text-sm text-zinc-400">Loading event...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">ORGANIZER PORTAL</p>
            <h1 className="mt-1 text-2xl font-semibold">Edit event</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Update your event details, then save or continue to tiers.
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            className="border-zinc-800 bg-transparent hover:bg-zinc-900"
          >
            <Link href="/dashboard/organizer">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-zinc-800 bg-zinc-950/60 lg:col-span-2">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold tracking-wide text-zinc-100">
                  Event details
                </h2>
                <span className="text-xs text-zinc-500">Edit mode</span>
              </div>

              <Separator className="my-4 bg-zinc-800" />

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Event title
                  </label>
                  <div className="relative">
                    <Type className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. OPM Sunset Sessions"
                      className="border-zinc-800 bg-zinc-900 pl-10 text-zinc-100 placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Genre
                  </label>
                  <div className="relative">
                    <Music className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <select
                      title="Genre"
                      value={genre}
                      onChange={(e) => setGenre(e.target.value)}
                      className="h-10 w-full rounded-md border border-zinc-800 bg-zinc-900 pl-10 pr-3 text-sm text-zinc-100 outline-none"
                    >
                      <option value="">Select genre</option>
                      {GENRES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <Input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Quezon City"
                      className="border-zinc-800 bg-zinc-900 pl-10 text-zinc-100 placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-zinc-300">
                      Event date
                    </label>
                    <div className="relative">
                      <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <Input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="border-zinc-800 bg-zinc-900 pl-10 text-zinc-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-zinc-300">
                      Time
                    </label>
                    <div className="relative">
                      <Clock3 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <Input
                        value={timeText}
                        onChange={(e) => setTimeText(e.target.value)}
                        placeholder="e.g. 7:30 PM"
                        className="border-zinc-800 bg-zinc-900 pl-10 text-zinc-100 placeholder:text-zinc-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Artists
                  </label>
                  <Input
                    value={artistsInput}
                    onChange={(e) => setArtistsInput(e.target.value)}
                    placeholder="Comma separated names"
                    className="border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Description
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-4 h-4 w-4 text-zinc-500" />
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={6}
                      placeholder="Describe the event..."
                      className="w-full rounded-md border border-zinc-800 bg-zinc-900 py-3 pr-3 pl-10 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Poster
                  </label>

                  {existingPosterUrl ? (
                    <div className="mb-3 overflow-hidden rounded-xl border border-zinc-800">
                      <img
                        src={existingPosterUrl}
                        alt="Current poster"
                        className="h-48 w-full object-cover"
                      />
                    </div>
                  ) : null}

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-4 hover:bg-zinc-900">
                    <ImagePlus className="h-5 w-5 text-zinc-400" />
                    <div className="min-w-0">
                      <p className="text-sm text-zinc-200">
                        {poster ? poster.name : "Upload new poster"}
                      </p>
                      <p className="text-xs text-zinc-500">
                        PNG, JPG up to 5MB
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={onPosterChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-5">
                <h2 className="text-sm font-semibold tracking-wide text-zinc-100">
                  Preview
                </h2>
                <Separator className="my-4 bg-zinc-800" />

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
                  <p className="text-xs text-zinc-500">{genre || "Genre"}</p>
                  <p className="mt-1 text-lg font-semibold text-zinc-100">
                    {title || "Untitled event"}
                  </p>

                  <div className="mt-4 space-y-2 text-sm text-zinc-300">
                    <p>{location || "No location yet"}</p>
                    <p>{eventDate || "No date yet"}</p>
                    <p>{timeText || "No time yet"}</p>
                  </div>

                  <p className="mt-4 line-clamp-4 text-xs text-zinc-500">
                    {description || "Description preview"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-5">
                <h2 className="text-sm font-semibold tracking-wide text-zinc-100">
                  Actions
                </h2>
                <Separator className="my-4 bg-zinc-800" />

                <div className="space-y-3">
                  <Button
                    onClick={() => handleSave("draft")}
                    disabled={savingDraft || publishing}
                    variant="outline"
                    className="w-full border-zinc-800 bg-transparent hover:bg-zinc-900"
                  >
                    {savingDraft ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Save Draft
                  </Button>

                  <Button
                    onClick={() => handleSave("published")}
                    disabled={savingDraft || publishing}
                    className="w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                  >
                    {publishing ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Save and Continue to Tiers
                  </Button>
                </div>

                <p className="mt-4 text-xs text-zinc-500">
                  After updating, continue to ticket tiers before publishing.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}