"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  format,
  isAfter,
  isEqual,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar as CalendarComp } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Search,
  Calendar as CalendarIcon,
  MapPin,
  Music,
  Clock,
  DollarSign,
  Loader2,
  Ticket,
} from "lucide-react";

import BuyTicketModal from "@/components/dash/customer/BuyTicketModal";
import { getEventTicketTiers, type TicketTier } from "@/lib/ticketOrderApi";
import { toast } from "sonner";

type EventStatus = "upcoming" | "outdated";

interface EventItem {
  id: string;
  title: string;
  genre: string;
  location: string;
  date: string | null;
  time: string;
  price: number;
  description: string;
  image: string;
  status?: string;
  artists?: string[];
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80";

const GENRES: string[] = [
  "R&B",
  "Classical",
  "Pop",
  "OPM",
  "Rock",
  "Jazz",
  "Hip-Hop",
  "Electronic",
  "Live Event",
];

function classifyEvent(dateStr: string | null | undefined): EventStatus {
  if (!dateStr || typeof dateStr !== "string") return "outdated";

  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) return "outdated";

  const today = startOfDay(new Date());
  const eventDay = startOfDay(parsed);

  if (isEqual(eventDay, today) || isAfter(eventDay, today)) {
    return "upcoming";
  }

  return "outdated";
}

function safeFormatDate(
  dateStr: string | null | undefined,
  pattern: string,
  fallback = "TBA"
) {
  if (!dateStr || typeof dateStr !== "string") return fallback;

  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) return fallback;

  return format(parsed, pattern);
}

function normalizePublishedEvents(payload: unknown): EventItem[] {
  const source = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { events?: unknown[] })?.events)
      ? (payload as { events: unknown[] }).events
      : Array.isArray((payload as { data?: unknown[] })?.data)
        ? (payload as { data: unknown[] }).data
        : [];

  return source
    .map((raw: unknown): EventItem | null => {
      const item = raw as Record<string, unknown>;

      const id = String(item.id ?? "").trim();
      if (!id) return null;

      return {
        id,
        title: String(item.title ?? "Untitled Event"),
        genre: String(item.genre ?? "Live Event"),
        location: String(item.location ?? "TBA"),
        date:
          typeof item.event_date === "string"
            ? item.event_date
            : typeof item.date === "string"
              ? item.date
              : null,
        time: String(item.time_text ?? item.time ?? "TBA"),
        price: Number(item.price_php ?? item.price ?? 0),
        description: String(item.description ?? ""),
        image: String(item.poster_url ?? item.image ?? FALLBACK_IMAGE),
        status: item.status ? String(item.status) : undefined,
        artists: Array.isArray(item.artists)
          ? item.artists.map((a: unknown) => String(a))
          : [],
      };
    })
    .filter((item: EventItem | null): item is EventItem => item !== null);
}

export default function CEventsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [buyOpen, setBuyOpen] = useState(false);
  const [tiers, setTiers] = useState<TicketTier[]>([]);
  const [tiersLoading, setTiersLoading] = useState(false);

  const [draftSearch, setDraftSearch] = useState("");
  const [draftGenre, setDraftGenre] = useState<string>("all");
  const [draftLocation, setDraftLocation] = useState("");
  const [draftDate, setDraftDate] = useState<Date | undefined>(undefined);

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState<string>("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState<Date | undefined>(undefined);

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    async function loadPublishedEvents() {
      try {
        setLoading(true);
        setError("");

        const cleanBase = API_BASE.replace(/\/+$/, "");
        const res = await fetch(`${cleanBase}/api/events/published`, {
          method: "GET",
          cache: "no-store",
          credentials: "include",
          signal: controller.signal,
        });

        const data = await res.json().catch(() => null);

        if (!res.ok) {
          throw new Error(data?.message || "Failed to fetch published events");
        }

        const normalized = normalizePublishedEvents(data);

        if (!mounted) return;
        setEvents(normalized);
      } catch (err: any) {
        if (!mounted || err?.name === "AbortError") return;
        setError(err?.message || "Failed to load events");
        setEvents([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadPublishedEvents();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  const allEventsWithStatus = useMemo(() => {
    return events.map((event) => ({
      ...event,
      computedStatus: classifyEvent(event.date),
    }));
  }, [events]);

  const upcomingEvents = useMemo(() => {
    return allEventsWithStatus.filter(
      (event) => event.computedStatus === "upcoming"
    );
  }, [allEventsWithStatus]);

  const applyFilters = () => {
    setSearch(draftSearch.trim());
    setGenre(draftGenre === "all" ? "" : draftGenre);
    setLocation(draftLocation.trim());
    setDate(draftDate);
  };

  const clearFilters = () => {
    setDraftSearch("");
    setDraftGenre("all");
    setDraftLocation("");
    setDraftDate(undefined);

    setSearch("");
    setGenre("");
    setLocation("");
    setDate(undefined);
  };

  const filteredUpcoming = useMemo(() => {
    return upcomingEvents.filter((event) => {
      const matchesSearch = search
        ? event.title.toLowerCase().includes(search.toLowerCase()) ||
          event.description.toLowerCase().includes(search.toLowerCase()) ||
          event.genre.toLowerCase().includes(search.toLowerCase())
        : true;

      const matchesGenre = genre
        ? event.genre.toLowerCase() === genre.toLowerCase()
        : true;

      const matchesLocation = location
        ? event.location.toLowerCase().includes(location.toLowerCase())
        : true;

      const matchesDate = date
        ? event.date &&
          safeFormatDate(event.date, "yyyy-MM-dd", "") ===
            format(date, "yyyy-MM-dd")
        : true;

      return Boolean(
        matchesSearch && matchesGenre && matchesLocation && matchesDate
      );
    });
  }, [upcomingEvents, search, genre, location, date]);

  useEffect(() => {
    const eventId = searchParams.get("event");
    if (!eventId || events.length === 0) return;

    const matched = events.find((event) => event.id === eventId);
    if (!matched) return;

    setSelectedEvent(matched);
    setDetailsOpen(true);
  }, [searchParams, events]);

  function openDetails(event: EventItem) {
    setSelectedEvent(event);
    setDetailsOpen(true);
  }

  function closeDetails(open: boolean) {
    setDetailsOpen(open);

    if (!open) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("event");
      const query = params.toString();
      router.replace(query ? `/eventsp?${query}` : "/eventsp");
    }
  }

  async function handleBookSelectedEvent() {
    if (!selectedEvent || tiersLoading) return;

    try {
      setTiersLoading(true);

      const res = await getEventTicketTiers(selectedEvent.id);

      if (!res.ok || !res.tiers) {
        toast.error(res.message || "Failed to load ticket tiers");
        return;
      }

      if (res.tiers.length === 0) {
        toast.error("No ticket tiers available for this event yet");
        return;
      }

      setTiers(res.tiers);

      setDetailsOpen(false);

      setTimeout(() => {
        setBuyOpen(true);
      }, 120);
    } catch (error) {
      console.error("handleBookSelectedEvent error:", error);
      toast.error("Something went wrong while loading ticket tiers");
    } finally {
      setTiersLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <main className="mx-auto max-w-[1600px] px-4 pb-14">
        <div className="pt-14">
          <p className="text-xs font-medium tracking-[0.25em] text-[#dd3737]">
            DISCOVER
          </p>

          <h1 className="mt-4 text-[48px] font-extrabold leading-[0.92] tracking-tight sm:text-[56px] md:text-[84px]">
            UPCOMING GIGS
          </h1>

          <p className="mt-6 max-w-2xl text-base text-white/60">
            Find your next indie experience in Metro Manila. Browse published
            organizer events, filter by genre, location, and date, then open the
            details to prepare for booking.
          </p>
        </div>

        <section className="mt-10 border border-white/10 bg-white/3">
          <div className="grid grid-cols-1 gap-4 p-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <Input
                  value={draftSearch}
                  onChange={(e) => setDraftSearch(e.target.value)}
                  placeholder="Search by title."
                  className="h-12 rounded-none border-white/15 bg-black/20 pl-10 text-white placeholder:text-white/35 focus-visible:ring-0"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <Select value={draftGenre} onValueChange={setDraftGenre}>
                <SelectTrigger className="h-12 w-full rounded-none border-white/15 bg-black/20 text-white">
                  <SelectValue placeholder="Genre" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-white/10 bg-[#0A0A0A] text-white">
                  <SelectItem value="all">All Genres</SelectItem>
                  {GENRES.map((genreOption) => (
                    <SelectItem key={genreOption} value={genreOption}>
                      {genreOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-3">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <Input
                  value={draftLocation}
                  onChange={(e) => setDraftLocation(e.target.value)}
                  placeholder="Location."
                  className="h-12 rounded-none border-white/15 bg-black/20 pl-10 text-white placeholder:text-white/35 focus-visible:ring-0"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "h-12 w-full rounded-none border-white/15 bg-black/20 justify-start text-left font-normal text-white hover:bg-white/10 hover:text-white",
                      !draftDate && "text-white/45"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {draftDate ? format(draftDate, "MMMM dd, yyyy") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto rounded-none border-white/10 bg-[#0A0A0A] p-0"
                  align="start"
                >
                  <CalendarComp
                    mode="single"
                    selected={draftDate}
                    onSelect={setDraftDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="lg:col-span-2 flex gap-2">
              <Button
                onClick={applyFilters}
                className="h-12 flex-1 rounded-none bg-[#dd3737] text-xs font-semibold tracking-[0.18em] text-black hover:bg-white"
              >
                APPLY
              </Button>

              <Button
                variant="outline"
                onClick={clearFilters}
                className="h-12 flex-1 rounded-none border-white/15 bg-transparent text-white hover:bg-white hover:text-black"
              >
                CLEAR
              </Button>
            </div>
          </div>
        </section>

        <section className="mt-8">
          {loading ? (
            <div className="border border-white/10 bg-white/3 p-10">
              <div className="flex items-center gap-3 text-sm text-white/75">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading events...
              </div>
            </div>
          ) : error ? (
            <div className="border border-white/10 bg-white/3 p-10">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          ) : filteredUpcoming.length === 0 ? (
            <div className="border border-dashed border-white/10 bg-white/3 p-10">
              <p className="text-sm text-white/70">No upcoming events found.</p>
              <p className="mt-2 text-xs text-white/45">
                Try adjusting your filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredUpcoming.map((event) => (
                <article
                  key={event.id}
                  className="overflow-hidden border border-white/10 bg-white/3 transition hover:border-white/20"
                >
                  <div className="h-64 overflow-hidden border-b border-white/10 bg-black/20">
                    <img
                      src={event.image || FALLBACK_IMAGE}
                      alt={event.title}
                      className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-[#dd3737]">
                          {event.genre}
                        </p>
                        <h2 className="mt-2 text-xl font-bold">{event.title}</h2>
                      </div>

                      <div className="border border-white/10 bg-white/3 px-3 py-2 text-xs font-semibold">
                        ₱{Number(event.price || 0).toLocaleString()}
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-2 text-sm text-white/70">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-white/45" />
                        <span>{event.location}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4 text-white/45" />
                        <span>
                          {safeFormatDate(event.date, "MMMM dd, yyyy", "No date yet")}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-white/45" />
                        <span>{event.time || "TBA"}</span>
                      </div>
                    </div>

                    <Button
                      onClick={() => openDetails(event)}
                      className="mt-5 h-11 w-full rounded-none bg-[#dd3737] text-xs font-semibold tracking-[0.18em] text-black hover:bg-white/90"
                    >
                      VIEW DETAILS
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Dialog open={detailsOpen} onOpenChange={closeDetails}>
        <DialogContent className="max-w-2xl rounded-none border-white/10 bg-[#0A0A0A] text-white">
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-extrabold">
                  {selectedEvent.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-white/60">
                  Review the event details before buying your ticket.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-2 space-y-4">
                <div className="overflow-hidden border border-white/10">
                  <img
                    src={selectedEvent.image || FALLBACK_IMAGE}
                    alt={selectedEvent.title}
                    className="h-56 w-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="inline-flex items-center gap-2 border border-white/15 bg-white/3 px-3 py-2">
                    <Music className="h-4 w-4 text-[#dd3737]" />
                    {selectedEvent.genre}
                  </span>

                  <span className="inline-flex items-center gap-2 border border-white/15 bg-white/3 px-3 py-2">
                    <MapPin className="h-4 w-4 text-white/70" />
                    {selectedEvent.location}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Date</p>
                    <p className="mt-1 font-semibold">
                      {safeFormatDate(
                        selectedEvent.date,
                        "MMMM dd, yyyy",
                        "No date yet"
                      )}
                    </p>
                  </div>

                  <div className="border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Time</p>
                    <p className="mt-1 font-semibold">
                      {selectedEvent.time || "TBA"}
                    </p>
                  </div>

                  <div className="border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Starting Price</p>
                    <p className="mt-1 font-semibold">
                      ₱{Number(selectedEvent.price || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Location</p>
                    <p className="mt-1 font-semibold">{selectedEvent.location}</p>
                  </div>
                </div>

                <div className="border border-white/10 bg-white/2 p-4">
                  <p className="text-xs text-white/45">Description</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">
                    {selectedEvent.description || "No description provided yet."}
                  </p>
                </div>

                {selectedEvent.artists && selectedEvent.artists.length > 0 && (
                  <div className="border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Artists</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedEvent.artists.map((artist, index) => (
                        <span
                          key={`${artist}-${index}`}
                          className="border border-white/15 bg-white/3 px-3 py-1 text-xs text-white/80"
                        >
                          {artist}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={handleBookSelectedEvent}
                    disabled={tiersLoading}
                    className="h-11 flex-1 rounded-none bg-[#dd3737] text-xs font-semibold tracking-[0.18em] text-black hover:bg-white"
                  >
                    {tiersLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        LOADING TIERS...
                      </>
                    ) : (
                      <>
                        <Ticket className="mr-2 h-4 w-4" />
                        BOOK TICKETS
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    className="h-11 rounded-none border-white/20 bg-transparent text-white hover:bg-white hover:text-black"
                    onClick={() => closeDetails(false)}
                  >
                    CLOSE
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <BuyTicketModal
        open={buyOpen}
        onOpenChange={setBuyOpen}
        eventId={selectedEvent?.id || ""}
        eventTitle={selectedEvent?.title || ""}
        tiers={tiers}
      />
    </div>
  );
}