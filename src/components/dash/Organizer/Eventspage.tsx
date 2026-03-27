"use client";

import { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

/* =========================
   TYPES
========================= */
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

/* =========================
   HELPERS
========================= */
function classifyEvent(dateStr: string | null | undefined): EventStatus {
  if (!dateStr || typeof dateStr !== "string") {
    return "outdated";
  }

  const parsed = parseISO(dateStr);

  if (!isValid(parsed)) {
    return "outdated";
  }

  const today = startOfDay(new Date());
  const d = startOfDay(parsed);

  if (isEqual(d, today) || isAfter(d, today)) return "upcoming";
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

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [draftSearch, setDraftSearch] = useState("");
  const [draftGenre, setDraftGenre] = useState<string>("");
  const [draftLocation, setDraftLocation] = useState("");
  const [draftDate, setDraftDate] = useState<Date | undefined>(undefined);

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState<string>("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState<Date | undefined>(undefined);

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const genres = [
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

  useEffect(() => {
    async function loadPublishedEvents() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API_BASE}/api/events/published`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || "Failed to fetch events");
        }

        const normalized: EventItem[] = Array.isArray(data)
          ? data.map((item: any) => ({
              id: item.id,
              title: item.title ?? "",
              genre: item.genre ?? "Live Event",
              location: item.location ?? "TBA",
              date: item.date ?? null,
              time: item.time ?? "TBA",
              price: Number(item.price ?? 0),
              description: item.description ?? "",
              image:
                item.image ??
                "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=60",
              status: item.status,
              artists: Array.isArray(item.artists) ? item.artists : [],
            }))
          : [];

        setEvents(normalized);
      } catch (e: any) {
        setError(e?.message || "Failed to load events");
        setEvents([]);
      } finally {
        setLoading(false);
      }
    }

    loadPublishedEvents();
  }, []);

  const allEventsWithStatus = useMemo(() => {
    return events.map((e) => ({
      ...e,
      status: classifyEvent(e.date),
    }));
  }, [events]);

  const upcomingEvents = useMemo(
    () => allEventsWithStatus.filter((e) => e.status === "upcoming"),
    [allEventsWithStatus]
  );

  const applyFilters = () => {
    setSearch(draftSearch);
    setGenre(draftGenre === "all" ? "" : draftGenre);
    setLocation(draftLocation);
    setDate(draftDate);
  };

  const clearFilters = () => {
    setDraftSearch("");
    setDraftGenre("");
    setDraftLocation("");
    setDraftDate(undefined);

    setSearch("");
    setGenre("");
    setLocation("");
    setDate(undefined);
  };

  const filterList = (items: (EventItem & { status: EventStatus })[]) => {
    let out = items;

    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter((e) => e.title.toLowerCase().includes(q));
    }

    if (genre) {
      out = out.filter((e) => e.genre.toLowerCase() === genre.toLowerCase());
    }

    if (location.trim()) {
      const loc = location.toLowerCase();
      out = out.filter((e) => e.location.toLowerCase().includes(loc));
    }

    if (date) {
      out = out.filter(
        (e) =>
          !!e.date &&
          safeFormatDate(e.date, "yyyy-MM-dd", "") === format(date, "yyyy-MM-dd")
      );
    }

    return out;
  };

  const filteredUpcoming = useMemo(
    () => filterList(upcomingEvents as (EventItem & { status: EventStatus })[]),
    [upcomingEvents, search, genre, location, date]
  );

  const openDetails = (event: EventItem) => {
    setSelectedEvent(event);
    setDetailsOpen(true);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-[#dd3737]" />
            <span className="text-xl font-extrabold tracking-wide">
              IMAJINATION
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="#"
              className="text-sm tracking-wider text-white/80 transition-colors hover:text-white"
            >
              EVENTS
            </a>
            <Button className="h-9 rounded-none bg-[#dd3737] px-6 text-xs font-semibold tracking-widest text-black hover:bg-[#D8FF7A]/90">
              SIGN IN
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6">
        <div className="pt-14">
          <p className="text-xs font-medium tracking-[0.25em] text-[#dd3737]">
            DISCOVER
          </p>

          <h1 className="mt-4 text-[56px] leading-[0.92] font-extrabold tracking-tight md:text-[84px]">
            UPCOMING GIGS
          </h1>

          <p className="mt-6 text-base text-white/60">
            Find your next indie experience in Metro Manila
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
                  placeholder="Search by title..."
                  className="h-12 rounded-none border-white/15 bg-black/20 pl-10 text-white placeholder:text-white/35 focus-visible:ring-0"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <Select value={draftGenre} onValueChange={setDraftGenre}>
                <SelectTrigger className="h-12 w-full rounded-none border-white/15 bg-black/20 text-white/80 focus:ring-0">
                  <Music className="mr-2 h-4 w-4 text-white/40" />
                  <SelectValue placeholder="Genre" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-white/10 bg-[#0A0A0A] text-white">
                  <SelectItem
                    value="all"
                    className="rounded-none focus:bg-white/10"
                  >
                    All
                  </SelectItem>
                  {genres.map((g) => (
                    <SelectItem
                      key={g}
                      value={g}
                      className="rounded-none focus:bg-white/10"
                    >
                      {g}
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
                  placeholder="Location (e.g. Makati)"
                  className="h-12 rounded-none border-white/15 bg-black/20 pl-10 text-white placeholder:text-white/35 focus-visible:ring-0"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "h-12 w-full rounded-none border border-white/15 bg-black/20 px-4 text-left text-sm",
                      draftDate ? "text-white/90" : "text-white/50"
                    )}
                  >
                    <span className="inline-flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4 text-white/40" />
                      {draftDate ? format(draftDate, "MM/dd/yyyy") : "mm/dd/yyyy"}
                    </span>
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto rounded-none border-white/10 bg-[#0A0A0A] p-0 text-white"
                  align="start"
                >
                  <CalendarComp
                    mode="single"
                    selected={draftDate}
                    onSelect={setDraftDate}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="mt-5 lg:col-span-2">
              <Button
                onClick={applyFilters}
                className="h-12 w-full rounded-none bg-[#dd3737] text-xs font-semibold tracking-[0.18em] text-black hover:bg-white/90"
              >
                APPLY FILTERS
              </Button>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 w-full text-center text-xs text-white/60 underline hover:text-white/90"
              >
                Clear filters
              </button>
            </div>
          </div>
        </section>

        <section className="mt-10 space-y-8">
          {loading ? (
            <div className="rounded-none border border-white/10 bg-black/20 p-10 text-center">
              <p className="text-xl font-extrabold">Loading events...</p>
            </div>
          ) : error ? (
            <div className="rounded-none border border-red-500/30 bg-red-500/10 p-10 text-center">
              <p className="text-xl font-extrabold text-red-300">
                Failed to load events
              </p>
              <p className="mt-2 text-sm text-white/70">{error}</p>
            </div>
          ) : (
            <div className="border border-white/10 bg-white/2">
              <div className="px-6 py-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-wide">
                      UPCOMING EVENTS
                    </h2>
                    <p className="mt-1 text-sm text-white/55">
                      Showing {filteredUpcoming.length} event
                      {filteredUpcoming.length !== 1 ? "s" : ""}
                    </p>
                  </div>

                  <p className="text-xs text-white/40">
                    Filters: {search ? `"${search}"` : "Any title"} •{" "}
                    {genre || "Any genre"} • {location || "Any location"} •{" "}
                    {date ? format(date, "MM/dd/yyyy") : "Any date"}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filteredUpcoming.map((e) => (
                    <div
                      key={e.id}
                      className="border border-white/10 bg-white/3 p-5"
                    >
                      <div className="mb-4 overflow-hidden border border-white/10">
                        <img
                          src={e.image}
                          alt={e.title}
                          className="h-40 w-full object-cover"
                          loading="lazy"
                        />
                      </div>

                      <p className="text-xs tracking-[0.22em] text-[#fcfbfb]">
                        {e.genre}
                      </p>

                      <h3 className="mt-2 text-lg font-bold">{e.title}</h3>

                      <div className="mt-5 grid grid-cols-2 gap-y-2 text-xs text-white/60">
                        <div className="inline-flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{e.location}</span>
                        </div>

                        <div className="inline-flex items-center justify-end gap-2">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          <span>{safeFormatDate(e.date, "MM/dd/yyyy", "TBA")}</span>
                        </div>

                        <div className="inline-flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{e.time}</span>
                        </div>

                        <div className="inline-flex items-center justify-end gap-2 text-white/80">
                          <DollarSign className="h-3.5 w-3.5" />
                          <span>₱{e.price.toLocaleString()}</span>
                        </div>
                      </div>

                      <Button
                        onClick={() => openDetails(e)}
                        className="mt-5 h-10 w-full rounded-none bg-[#dd3737] text-xs font-semibold tracking-[0.18em] text-black hover:bg-white/90"
                      >
                        VIEW DETAILS
                      </Button>
                    </div>
                  ))}
                </div>

                {filteredUpcoming.length === 0 && (
                  <div className="mt-10 rounded-none border border-white/10 bg-black/20 p-10 text-center">
                    <p className="text-xl font-extrabold">
                      No upcoming events match your filters.
                    </p>
                    <p className="mt-2 text-sm text-white/55">
                      Try changing genre, location, or date.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <div className="h-14" />
      </main>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl rounded-none border-white/10 bg-[#0A0A0A] text-white">
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-extrabold">
                  {selectedEvent.title}
                </DialogTitle>
              </DialogHeader>

              <div className="mt-2 space-y-4">
                <div className="mt-4 overflow-hidden border border-white/10">
                  <img
                    src={selectedEvent.image}
                    alt={selectedEvent.title}
                    className="h-56 w-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="inline-flex items-center gap-2 rounded-none border border-white/15 bg-white/3 px-3 py-2">
                    <Music className="h-4 w-4 text-[#dd3737]" />
                    {selectedEvent.genre}
                  </span>

                  <span className="inline-flex items-center gap-2 rounded-none border border-white/15 bg-white/3 px-3 py-2">
                    <MapPin className="h-4 w-4 text-white/70" />
                    {selectedEvent.location}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-none border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Date</p>
                    <p className="mt-1 font-semibold">
                      {safeFormatDate(
                        selectedEvent.date,
                        "MMMM dd, yyyy",
                        "No date yet"
                      )}
                    </p>
                  </div>

                  <div className="rounded-none border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Time</p>
                    <p className="mt-1 font-semibold">{selectedEvent.time}</p>
                  </div>

                  <div className="rounded-none border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Starting Price</p>
                    <p className="mt-1 font-semibold text-[#f7f4f4]">
                      ₱{selectedEvent.price.toLocaleString()}
                    </p>
                  </div>

                  <div className="rounded-none border border-white/10 bg-white/2 p-4">
                    <p className="text-xs text-white/45">Location</p>
                    <p className="mt-1 font-semibold">
                      {selectedEvent.location}
                    </p>
                  </div>
                </div>

                <div className="rounded-none border border-white/10 bg-white/2 p-4">
                  <p className="text-xs text-white/45">Description</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">
                    {selectedEvent.description}
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button className="h-11 flex-1 rounded-none bg-[#dd3737] text-xs font-semibold tracking-[0.18em] text-black hover:bg-white">
                    BOOK TICKETS
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 rounded-none border-white/20 bg-transparent text-white hover:bg-white hover:text-black"
                    onClick={() => setDetailsOpen(false)}
                  >
                    CLOSE
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}