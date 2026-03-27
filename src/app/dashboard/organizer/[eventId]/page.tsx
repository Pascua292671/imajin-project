"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  Clock3,
  MapPin,
  Music,
  FileText,
  Pencil,
  Ticket,
  Eye,
  Loader2,
  Circle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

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

type Tier = {
  id: string;
  name: string;
  price_php: number;
  capacity: number;
  sold: number;
};

function formatDate(dateStr?: string | null) {
  if (!dateStr) return "No date yet";

  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;

  return d.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getStatusStyles(status: EventStatus) {
  switch (status) {
    case "published":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/20";
    case "unpublished":
      return "bg-amber-500/15 text-amber-300 border-amber-500/20";
    case "draft":
    default:
      return "bg-zinc-500/15 text-zinc-300 border-zinc-500/20";
  }
}

export default function OrganizerEventViewPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.eventId as string;

  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<EventDetails | null>(null);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [publishLoading, setPublishLoading] = useState(false);
  const [unpublishLoading, setUnpublishLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function loadEventDetails() {
    if (!eventId) return;

    try {
      setLoading(true);

      const [eventRes, tiersRes] = await Promise.all([
        fetch(`${API_BASE}/api/events/${eventId}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${API_BASE}/api/events/${eventId}/tiers`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const eventData = await eventRes.json().catch(() => null);
      const tiersData = await tiersRes.json().catch(() => null);

      if (!eventRes.ok || !eventData) {
        throw new Error(eventData?.message || "Failed to load event");
      }

      setEvent({
        id: eventData.id,
        title: eventData.title ?? "",
        genre: eventData.genre ?? "",
        poster_url: eventData.poster_url ?? null,
        location: eventData.location ?? "",
        description: eventData.description ?? "",
        time_text: eventData.time_text ?? "",
        event_date: eventData.event_date ?? "",
        status: eventData.status ?? "draft",
        artists: Array.isArray(eventData.artists) ? eventData.artists : [],
      });

      setTiers(Array.isArray(tiersData) ? tiersData : []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load event details");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEventDetails();
  }, [eventId]);

  const totalCapacity = useMemo(
    () => tiers.reduce((sum, tier) => sum + Number(tier.capacity || 0), 0),
    [tiers]
  );

  const totalSold = useMemo(
    () => tiers.reduce((sum, tier) => sum + Number(tier.sold || 0), 0),
    [tiers]
  );

  async function handlePublish() {
    if (!eventId) return;

    if (tiers.length === 0) {
      toast.error("Add at least one ticket tier before publishing");
      return;
    }

    try {
      setPublishLoading(true);

      const res = await fetch(`${API_BASE}/api/events/${eventId}/publish`, {
        method: "PATCH",
        credentials: "include",
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to publish event");
      }

      toast.success("Event published");
      await loadEventDetails();
    } catch (e: any) {
      toast.error(e?.message || "Failed to publish event");
    } finally {
      setPublishLoading(false);
    }
  }

  async function handleUnpublish() {
    if (!eventId) return;

    try {
      setUnpublishLoading(true);

      const res = await fetch(`${API_BASE}/api/events/${eventId}/unpublish`, {
        method: "PATCH",
        credentials: "include",
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to unpublish event");
      }

      toast.success("Event unpublished");
      await loadEventDetails();
    } catch (e: any) {
      toast.error(e?.message || "Failed to unpublish event");
    } finally {
      setUnpublishLoading(false);
    }
  }

  async function handleDelete() {
    if (!eventId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );
    if (!confirmed) return;

    try {
      setDeleteLoading(true);

      const res = await fetch(`${API_BASE}/api/events/${eventId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to delete event");
      }

      toast.success("Event deleted");
      router.push("/dashboard/organizer");
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete event");
    } finally {
      setDeleteLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6">
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading event details...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6">
            <p className="text-sm text-zinc-400">Event not found.</p>
            <Button
              asChild
              className="mt-4 border-zinc-800 bg-transparent hover:bg-zinc-900"
              variant="outline"
            >
              <Link href="/dashboard/organizer">
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back to organizer dashboard
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
              Organizer Portal
            </p>
            <h1 className="mt-1 text-2xl font-semibold">Event overview</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Review your event details, ticket tiers, and publishing status.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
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

            <Button
              asChild
              variant="outline"
              className="border-zinc-800 bg-transparent hover:bg-zinc-900"
            >
              <Link href={`/dashboard/organizer/${eventId}/edit`}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit Event
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="border-zinc-800 bg-transparent hover:bg-zinc-900"
            >
              <Link href={`/dashboard/organizer/${eventId}/tier`}>
                <Ticket className="mr-2 h-4 w-4" />
                Manage Tiers
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card className="overflow-hidden border-zinc-800 bg-zinc-950/60">
              {event.poster_url ? (
                <div className="border-b border-zinc-800">
                  <img
                    src={event.poster_url}
                    alt={event.title}
                    className="h-70 w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-70 items-center justify-center border-b border-zinc-800 bg-zinc-900/40 text-zinc-500">
                  <div className="text-center">
                    <Eye className="mx-auto mb-2 h-8 w-8" />
                    <p className="text-sm">No poster uploaded</p>
                  </div>
                </div>
              )}

              <CardContent className="p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyles(
                      event.status
                    )}`}
                  >
                    <Circle className="mr-2 h-2.5 w-2.5 fill-current" />
                    {event.status}
                  </span>

                  {event.genre ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-300">
                      <Music className="h-3.5 w-3.5" />
                      {event.genre}
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-4 text-3xl font-semibold">{event.title}</h2>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <MapPin className="h-4 w-4" />
                      Location
                    </div>
                    <p className="mt-2 text-sm text-zinc-100">
                      {event.location || "No location yet"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <CalendarDays className="h-4 w-4" />
                      Date
                    </div>
                    <p className="mt-2 text-sm text-zinc-100">
                      {formatDate(event.event_date)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <Clock3 className="h-4 w-4" />
                      Time
                    </div>
                    <p className="mt-2 text-sm text-zinc-100">
                      {event.time_text || "No time yet"}
                    </p>
                  </div>
                </div>

                <Separator className="my-5 bg-zinc-800" />

                <div>
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-200">
                    <FileText className="h-4 w-4" />
                    Description
                  </div>
                  <p className="whitespace-pre-line text-sm leading-7 text-zinc-400">
                    {event.description || "No description yet."}
                  </p>
                </div>

                <Separator className="my-5 bg-zinc-800" />

                <div>
                  <div className="mb-3 text-sm font-medium text-zinc-200">
                    Artists
                  </div>
                  {event.artists.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {event.artists.map((artist, index) => (
                        <span
                          key={`${artist}-${index}`}
                          className="rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-300"
                        >
                          {artist}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-zinc-500">No artists listed yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold tracking-wide text-zinc-100">
                    Ticket tiers
                  </h3>

                  <Button
                    asChild
                    variant="outline"
                    className="border-zinc-800 bg-transparent hover:bg-zinc-900"
                  >
                    <Link href={`/dashboard/organizer/${eventId}/tier`}>
                      Manage
                    </Link>
                  </Button>
                </div>

                <Separator className="my-4 bg-zinc-800" />

                {tiers.length === 0 ? (
                  <p className="text-sm text-zinc-500">
                    No tiers yet. Add at least one ticket tier before publishing.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {tiers.map((tier) => (
                      <div
                        key={tier.id}
                        className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/30 p-4"
                      >
                        <div>
                          <p className="font-medium text-zinc-100">{tier.name}</p>
                          <p className="mt-1 text-xs text-zinc-400">
                            ₱{Number(tier.price_php).toLocaleString()} • Capacity{" "}
                            {tier.capacity} • Sold {tier.sold}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-zinc-500">Remaining</p>
                          <p className="text-sm font-semibold text-zinc-100">
                            {Math.max(Number(tier.capacity) - Number(tier.sold), 0)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-5">
                <h3 className="text-sm font-semibold tracking-wide text-zinc-100">
                  Summary
                </h3>
                <Separator className="my-4 bg-zinc-800" />

                <div className="space-y-4">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                    <p className="text-xs text-zinc-500">Ticket tiers</p>
                    <p className="mt-1 text-2xl font-semibold text-zinc-100">
                      {tiers.length}
                    </p>
                  </div>

                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                    <p className="text-xs text-zinc-500">Total capacity</p>
                    <p className="mt-1 text-2xl font-semibold text-zinc-100">
                      {totalCapacity}
                    </p>
                  </div>

                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                    <p className="text-xs text-zinc-500">Tickets sold</p>
                    <p className="mt-1 text-2xl font-semibold text-zinc-100">
                      {totalSold}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-950/60">
              <CardContent className="p-5">
                <h3 className="text-sm font-semibold tracking-wide text-zinc-100">
                  Actions
                </h3>
                <Separator className="my-4 bg-zinc-800" />

                <div className="space-y-3">
                  {event.status !== "published" ? (
                    <Button
                      onClick={handlePublish}
                      disabled={publishLoading}
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                    >
                      {publishLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Ticket className="mr-2 h-4 w-4" />
                      )}
                      Publish Event
                    </Button>
                  ) : (
                    <Button
                      onClick={handleUnpublish}
                      disabled={unpublishLoading}
                      variant="outline"
                      className="w-full border-zinc-800 bg-transparent hover:bg-zinc-900"
                    >
                      {unpublishLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Circle className="mr-2 h-4 w-4" />
                      )}
                      Unpublish Event
                    </Button>
                  )}

                  <Button
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    variant="outline"
                    className="w-full border-red-900 text-red-300 hover:bg-red-950"
                  >
                    {deleteLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Delete Event
                  </Button>
                </div>

                <p className="mt-4 text-xs text-zinc-500">
                  Make sure your event details and ticket tiers are complete before
                  publishing.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}