"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  Ticket,
  Heart,
  Bell,
  User as UserIcon,
  ChevronRight,
  MapPin,
  Clock,
  Search,
  LogOut,
  Loader2,
  Mail,
  Phone,
  MapPinned,
  Sparkles,
  Bookmark,
  CheckCircle2,
  Receipt,
  QrCode,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { logoutRequest } from "@/lib/auth";
import { getMyBookings, confirmBooking } from "@/lib/bookingApi";
import {
  getMyTicketOrders,
  getTicketOrderById,
  type MyTicketOrderItem,
  type TicketOrderResponse,
} from "@/lib/ticketOrderApi";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CustomerProfileResponse = {
  role: "customer";
  user: {
    id?: number | string;
    email?: string | null;
    role?: string | null;
    username?: string | null;
    name?: string | null;
    phone_no?: string | null;
    address?: string | null;
  };
  profile?: {
    nickname?: string | null;
    bio?: string | null;
    city?: string | null;
    barangay?: string | null;
    preferred_genre?: string | null;
    timezone?: string | null;
    profile_image_url?: string | null;
    receive_email_notifications?: boolean;
    receive_sms_alerts?: boolean;
  } | null;
};

type PublishedEvent = {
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
};

type BookingItem = {
  id: number;
  booking_code: string;
  event_id: string;
  quantity: number;
  total_price: number;
  status: "reserved" | "booked" | "cancelled";
  reserved_at: string | null;
  booked_at: string | null;
  created_at: string;
  event: {
    id: string;
    title: string;
    genre: string;
    image: string;
    location: string;
    date: string | null;
    time: string;
    description: string;
  };
};

function safeDateLabel(dateStr: string | null | undefined) {
  if (!dateStr) return "TBA";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "TBA";

  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function safeDateTimeLabel(dateStr: string | null | undefined) {
  if (!dateStr) return "TBA";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "TBA";

  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function priceLabel(value: number | string | null | undefined) {
  return `₱${Number(value || 0).toLocaleString()}`;
}

function extractPublishedEvents(data: unknown): PublishedEvent[] {
  const raw = Array.isArray(data)
    ? data
    : Array.isArray((data as any)?.events)
      ? (data as any).events
      : Array.isArray((data as any)?.data)
        ? (data as any).data
        : [];

  return raw.map((item: any) => ({
    id: String(item.id ?? ""),
    title: item.title ?? "Untitled event",
    genre: item.genre ?? "Live Event",
    location: item.location ?? "TBA",
    date: item.event_date ?? item.date ?? null,
    time: item.time_text ?? item.time ?? "TBA",
    price: Number(item.price_php ?? item.price ?? 0),
    description: item.description ?? "",
    image: item.poster_url ?? item.image ?? "",
    status: item.status ?? undefined,
  }));
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [profile, setProfile] = useState<CustomerProfileResponse | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [events, setEvents] = useState<PublishedEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [reservedBookings, setReservedBookings] = useState<BookingItem[]>([]);
  const [bookedBookings, setBookedBookings] = useState<BookingItem[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [confirmingBookingId, setConfirmingBookingId] = useState<number | null>(
    null,
  );

  const [ticketOrders, setTicketOrders] = useState<MyTicketOrderItem[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] =
    useState<TicketOrderResponse | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [viewingOrderId, setViewingOrderId] = useState<string | null>(null);

  const activeTab = searchParams.get("tab") || "events";

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    async function loadProfile() {
      try {
        setProfileLoading(true);

        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await res.json().catch(() => null);

        if (!mounted) return;

        if (!res.ok) {
          router.replace("/login");
          return;
        }

        const role = String(data?.role ?? data?.user?.role ?? "").toLowerCase();

        if (!data?.user || role !== "customer") {
          router.replace("/login");
          return;
        }

        setProfile({
          role: "customer",
          user: data.user,
          profile: data.profile ?? null,
        });
      } catch (error: any) {
        if (!mounted) return;
        if (error?.name === "AbortError") return;
        router.replace("/login");
      } finally {
        if (mounted) {
          setProfileLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    async function loadPublishedEvents() {
      try {
        setEventsLoading(true);

        const res = await fetch("/api/events/published", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await res.json().catch(() => null);

        if (!mounted) return;

        if (!res.ok) {
          throw new Error(data?.message || "Failed to load events");
        }

        const normalized = extractPublishedEvents(data).filter(
          (item) => item.id !== "",
        );

        setEvents(normalized);
      } catch (error: any) {
        if (!mounted) return;
        if (error?.name === "AbortError") return;

        setEvents([]);
        toast.error(error?.message || "Failed to load events");
      } finally {
        if (mounted) {
          setEventsLoading(false);
        }
      }
    }

    loadPublishedEvents();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  async function loadBookings() {
    try {
      setBookingsLoading(true);

      const [reservedRes, bookedRes] = await Promise.all([
        getMyBookings("reserved"),
        getMyBookings("booked"),
      ]);

      if (!reservedRes.ok) {
        throw new Error(
          reservedRes.data?.message || "Failed to load reserved bookings",
        );
      }

      if (!bookedRes.ok) {
        throw new Error(
          bookedRes.data?.message || "Failed to load booked bookings",
        );
      }

      setReservedBookings(reservedRes.data?.bookings || []);
      setBookedBookings(bookedRes.data?.bookings || []);
    } catch (error: any) {
      setReservedBookings([]);
      setBookedBookings([]);
      toast.error(error?.message || "Failed to load bookings");
    } finally {
      setBookingsLoading(false);
    }
  }

  async function loadTicketOrders() {
    try {
      setTicketsLoading(true);

      const res = await getMyTicketOrders();

      if (!res.ok) {
        throw new Error(res.message || "Failed to load purchased tickets");
      }

      setTicketOrders(res.orders || []);
    } catch (error: any) {
      setTicketOrders([]);
      toast.error(error?.message || "Failed to load purchased tickets");
    } finally {
      setTicketsLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
    loadTicketOrders();
  }, []);

  const customerName = useMemo(() => {
    const nickname = profile?.profile?.nickname?.trim();
    const username = profile?.user?.username?.trim();
    const name = profile?.user?.name?.trim();

    return nickname || name || username || "Customer";
  }, [profile]);

  const customerEmail = profile?.user?.email?.trim() || "No email yet";
  const customerPhone = profile?.user?.phone_no?.trim() || "No phone yet";
  const customerAddress =
    profile?.user?.address?.trim() ||
    [profile?.profile?.barangay?.trim(), profile?.profile?.city?.trim()]
      .filter(Boolean)
      .join(", ") ||
    "No address yet";

  const preferredGenre =
    profile?.profile?.preferred_genre?.trim() || "Not set yet";

  const profileCompletion = useMemo(() => {
    const user = profile?.user;
    const p = profile?.profile;

    const checks = [
      Boolean(user?.name),
      Boolean(user?.username),
      Boolean(user?.email),
      Boolean(user?.phone_no),
      Boolean(user?.address),
      Boolean(p?.nickname),
      Boolean(p?.city),
      Boolean(p?.barangay),
      Boolean(p?.preferred_genre),
      Boolean(p?.bio),
    ];

    const filled = checks.filter(Boolean).length;
    return `${Math.round((filled / checks.length) * 100)}%`;
  }, [profile]);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();

    const base = [...events];

    if (!q) return base.slice(0, 6);

    return base
      .filter((e) =>
        [e.title, e.location, e.genre, e.description].some((v) =>
          String(v || "")
            .toLowerCase()
            .includes(q),
        ),
      )
      .slice(0, 6);
  }, [query, events]);

  async function logout() {
    try {
      setLogoutLoading(true);
      await logoutRequest();
      router.replace("/login");
    } catch {
      router.replace("/login");
    } finally {
      setLogoutLoading(false);
    }
  }

  async function handleConfirmBooking(bookingId: number) {
    try {
      setConfirmingBookingId(bookingId);

      const res = await confirmBooking(bookingId);

      if (!res.ok) {
        toast.error(res.data?.message || "Failed to confirm booking");
        return;
      }

      toast.success("Booking confirmed successfully");
      await loadBookings();
      router.push("/dashboard/customer?tab=booked");
    } catch (error) {
      console.error("handleConfirmBooking error:", error);
      toast.error("Something went wrong while confirming booking");
    } finally {
      setConfirmingBookingId(null);
    }
  }

  async function handleViewTicketOrder(orderId: string) {
    try {
      setViewingOrderId(orderId);

      const res = await getTicketOrderById(orderId);
      console.log("ticket order details:", res);

      if (!res.ok || !res.data) {
        toast.error(res.message || "Failed to load ticket receipt");
        return;
      }

      setSelectedOrder(res.data);
      setReceiptOpen(true);
    } catch (error) {
      console.error("handleViewTicketOrder error:", error);
      toast.error("Something went wrong while loading the receipt");
    } finally {
      setViewingOrderId(null);
    }
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-[#07070b] text-zinc-100">
        <div className="mx-auto flex min-h-screen max-w-7xl items-center px-4 py-12">
          <div className="w-full rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading customer dashboard...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#07070b] text-zinc-100">
      <div className="pointer-events-none fixed inset-0 opacity-60">
        <div className="absolute left-1/2 -top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-zinc-400">
              Customer Dashboard
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              Welcome back, <span className="text-white">{customerName}</span>
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Discover events, manage your profile, track reservations, and view
              your purchased tickets.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 md:flex">
              <Search className="h-4 w-4 text-zinc-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, genre, or location"
                className="h-8 w-72 border-0 bg-transparent p-0 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-0"
              />
            </div>

            <Button
              onClick={logout}
              variant="secondary"
              disabled={logoutLoading}
              className="rounded-2xl border border-white/10 bg-white/5 text-zinc-100 hover:bg-white/10"
            >
              {logoutLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 h-4 w-4" />
              )}
              Logout
            </Button>
          </div>
        </div>

        <div className="mt-5 md:hidden">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
            <Search className="h-4 w-4 text-zinc-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events"
              className="h-9 border-0 bg-transparent p-0 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-0"
            />
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            icon={<Ticket className="h-5 w-5" />}
            label="Available Events"
            value={String(events.length)}
            hint="Published by organizers"
          />
          <StatCard
            icon={<Bookmark className="h-5 w-5" />}
            label="Reserved"
            value={String(reservedBookings.length)}
            hint="Pending confirmations"
          />
          <StatCard
            icon={<Heart className="h-5 w-5" />}
            label="Booked"
            value={String(bookedBookings.length)}
            hint="Confirmed bookings"
          />
          <StatCard
            icon={<Receipt className="h-5 w-5" />}
            label="Purchased Tickets"
            value={String(ticketOrders.length)}
            hint="Receipt and QR saved"
          />
          <StatCard
            icon={<UserIcon className="h-5 w-5" />}
            label="Profile Completion"
            value={profileCompletion}
            hint="Complete profile for faster checkout"
          />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            asChild
            variant={activeTab === "events" ? "default" : "secondary"}
            className="rounded-2xl"
          >
            <Link href="/dashboard/customer?tab=events">Events</Link>
          </Button>

          <Button
            asChild
            variant={activeTab === "reserved" ? "default" : "secondary"}
            className="rounded-2xl"
          >
            <Link href="/dashboard/customer?tab=reserved">Reserved</Link>
          </Button>

          <Button
            asChild
            variant={activeTab === "booked" ? "default" : "secondary"}
            className="rounded-2xl"
          >
            <Link href="/dashboard/customer?tab=booked">Booked</Link>
          </Button>

          <Button
            asChild
            variant={activeTab === "tickets" ? "default" : "secondary"}
            className="rounded-2xl"
          >
            <Link href="/dashboard/customer?tab=tickets">
              Purchased Tickets
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            {(activeTab === "events" || !activeTab) && (
              <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 p-6">
                  <div>
                    <h2 className="text-lg font-semibold">Upcoming events</h2>
                    <p className="mt-1 text-sm text-zinc-400">
                      Browse events posted by organizer accounts.
                    </p>
                  </div>

                  <Link
                    href="/eventsp"
                    className="inline-flex items-center gap-1 text-sm text-zinc-200 hover:text-white"
                  >
                    Browse all <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="p-6">
                  {eventsLoading ? (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                      <div className="flex items-center gap-3 text-sm text-zinc-200">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading events...
                      </div>
                    </div>
                  ) : filteredEvents.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                      <p className="text-sm text-zinc-200">
                        No matching events found.
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Try another title, genre, or location.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
                      {filteredEvents.map((ev) => (
                        <EventTile key={ev.id} ev={ev} />
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {activeTab === "reserved" && (
              <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur">
                <div className="border-b border-white/10 p-6">
                  <h2 className="text-lg font-semibold">Reserved events</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Events you reserved but have not confirmed yet.
                  </p>
                </div>

                <div className="p-6">
                  {bookingsLoading ? (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                      <div className="flex items-center gap-3 text-sm text-zinc-200">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading reserved bookings...
                      </div>
                    </div>
                  ) : reservedBookings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-5">
                      <p className="text-sm text-zinc-200">
                        No reservations yet.
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Reserve an event from the available events section or
                        full events page.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {reservedBookings.map((booking) => (
                        <BookingCard
                          key={booking.id}
                          booking={booking}
                          action={
                            <Button
                              onClick={() => handleConfirmBooking(booking.id)}
                              disabled={confirmingBookingId === booking.id}
                              className="w-full rounded-2xl"
                            >
                              {confirmingBookingId === booking.id ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Confirming...
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="mr-2 h-4 w-4" />
                                  Confirm Booking
                                </>
                              )}
                            </Button>
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {activeTab === "booked" && (
              <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur">
                <div className="border-b border-white/10 p-6">
                  <h2 className="text-lg font-semibold">Booked events</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Confirmed bookings that are ready in your booking history.
                  </p>
                </div>

                <div className="p-6">
                  {bookingsLoading ? (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                      <div className="flex items-center gap-3 text-sm text-zinc-200">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading booked events...
                      </div>
                    </div>
                  ) : bookedBookings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-5">
                      <p className="text-sm text-zinc-200">
                        No booked events yet.
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Confirm a reserved event and it will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {bookedBookings.map((booking) => (
                        <BookingCard
                          key={booking.id}
                          booking={booking}
                          action={
                            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-medium text-emerald-300">
                              Confirmed booking
                            </div>
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {activeTab === "tickets" && (
              <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur">
                <div className="border-b border-white/10 p-6">
                  <h2 className="text-lg font-semibold">Purchased tickets</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    View your saved receipt and QR tickets anytime.
                  </p>
                </div>

                <div className="p-6">
                  {ticketsLoading ? (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                      <div className="flex items-center gap-3 text-sm text-zinc-200">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading purchased tickets...
                      </div>
                    </div>
                  ) : ticketOrders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-5">
                      <p className="text-sm text-zinc-200">
                        No purchased tickets yet.
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Buy a ticket from the events page and it will appear
                        here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {ticketOrders.map((order) => (
                        <TicketOrderCard
                          key={order.id}
                          order={order}
                          loading={viewingOrderId === order.id}
                          onView={() => handleViewTicketOrder(order.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>

          <div className="space-y-6">
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur">
              <div className="border-b border-white/10 p-6">
                <h2 className="text-lg font-semibold">My profile</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Customer profile preview and quick edit shortcut.
                </p>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                    {profile.profile?.profile_image_url ? (
                      <img
                        src={profile.profile.profile_image_url}
                        alt={customerName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserIcon className="h-7 w-7 text-zinc-400" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-white">
                      {customerName}
                    </p>
                    <p className="truncate text-sm text-zinc-400">
                      @{profile.user.username || "no-username"}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Preferred genre: {preferredGenre}
                    </p>
                  </div>
                </div>

                {profile.profile?.bio ? (
                  <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                    {profile.profile.bio}
                  </p>
                ) : (
                  <p className="mt-4 text-sm text-zinc-500">
                    No bio yet. Add a short intro in your profile page.
                  </p>
                )}

                <div className="mt-5 space-y-3 text-sm text-zinc-300">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-zinc-400" />
                    <span className="truncate">{customerEmail}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-zinc-400" />
                    <span>{customerPhone}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPinned className="h-4 w-4 text-zinc-400" />
                    <span>{customerAddress}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Bell className="h-4 w-4 text-zinc-400" />
                    <span>
                      Notifications:{" "}
                      {profile.profile?.receive_email_notifications ||
                      profile.profile?.receive_sms_alerts
                        ? "Enabled"
                        : "Disabled"}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex gap-3">
                  <Button
                    asChild
                    className="flex-1 rounded-2xl bg-linear-to-r from-indigo-500 to-emerald-400 font-semibold text-black hover:opacity-95"
                  >
                    <Link href="/profile">Edit profile</Link>
                  </Button>

                  <Button
                    asChild
                    variant="secondary"
                    className="rounded-2xl border border-white/10 bg-white/5 text-zinc-100 hover:bg-white/10"
                  >
                    <Link href="/eventsp">Find events</Link>
                  </Button>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur">
              <div className="border-b border-white/10 p-6">
                <h2 className="text-lg font-semibold">Quick actions</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Common shortcuts for customer flow.
                </p>
              </div>

              <div className="space-y-3 p-6">
                <QuickAction
                  href="/eventsp"
                  title="Browse all events"
                  desc="Search by title, location, genre, and date."
                  icon={<Calendar className="h-4 w-4" />}
                />
                <QuickAction
                  href="/profile"
                  title="Update profile"
                  desc="Add address, preferences, and contact details."
                  icon={<UserIcon className="h-4 w-4" />}
                />
                <QuickAction
                  href="/dashboard/customer?tab=reserved"
                  title="View reserved events"
                  desc="Check your pending reservations."
                  icon={<Sparkles className="h-4 w-4" />}
                />
                <QuickAction
                  href="/dashboard/customer?tab=tickets"
                  title="Open purchased tickets"
                  desc="See your receipt and QR tickets again."
                  icon={<QrCode className="h-4 w-4" />}
                />
              </div>
            </section>
          </div>
        </div>
      </div>

      <TicketReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        data={selectedOrder}
      />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-2 text-zinc-200">
          {icon}
        </div>
        <span className="text-2xl font-semibold text-zinc-100">{value}</span>
      </div>
      <p className="mt-3 text-sm text-zinc-200">{label}</p>
      <p className="mt-1 text-xs text-zinc-500">{hint}</p>
    </div>
  );
}

function EventTile({ ev }: { ev: PublishedEvent }) {
  return (
    <div className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 transition hover:bg-white/10">
      <div className="h-44 w-full overflow-hidden border-b border-white/10 bg-black/20">
        {ev.image ? (
          <img
            src={ev.image}
            alt={ev.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-zinc-500">
            No image
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">{ev.genre}</p>
            <p className="mt-1 text-base font-semibold text-zinc-100">
              {ev.title}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-200">
            {priceLabel(ev.price)}
          </div>
        </div>

        <div className="mt-4 space-y-2 text-sm text-zinc-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-zinc-400" />
            <span>{ev.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-400" />
            <span>{safeDateLabel(ev.date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-zinc-400" />
            <span>{ev.time || "TBA"}</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <Link
            href={`/eventsp?event=${encodeURIComponent(ev.id)}`}
            className="text-sm text-zinc-200 underline underline-offset-4 hover:text-white"
          >
            View details
          </Link>

          <Button
            asChild
            className="h-9 rounded-2xl bg-linear-to-r from-indigo-500 to-emerald-400 font-semibold text-black hover:opacity-95"
          >
            <Link href={`/eventsp?event=${encodeURIComponent(ev.id)}`}>
              Reserve
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function BookingCard({
  booking,
  action,
}: {
  booking: BookingItem;
  action?: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
      <div className="h-44 w-full overflow-hidden border-b border-white/10 bg-black/20">
        {booking.event.image ? (
          <img
            src={booking.event.image}
            alt={booking.event.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-zinc-500">
            No image
          </div>
        )}
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">{booking.event.genre}</p>
            <p className="mt-1 text-base font-semibold text-zinc-100">
              {booking.event.title}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-200">
            {priceLabel(booking.total_price)}
          </div>
        </div>

        <div className="space-y-2 text-sm text-zinc-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-zinc-400" />
            <span>{booking.event.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-400" />
            <span>{safeDateLabel(booking.event.date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-zinc-400" />
            <span>{booking.event.time || "TBA"}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/20 p-3 text-sm text-zinc-300">
          <p>Quantity: {booking.quantity}</p>
          <p className="mt-1">Booking Code: {booking.booking_code}</p>
          <p className="mt-1">Status: {booking.status}</p>
        </div>

        {action}
      </div>
    </div>
  );
}

function TicketOrderCard({
  order,
  onView,
  loading,
}: {
  order: MyTicketOrderItem;
  onView: () => void;
  loading: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
      <div className="h-44 w-full overflow-hidden border-b border-white/10 bg-black/20">
        {order.eventImage ? (
          <img
            src={order.eventImage}
            alt={order.eventTitle}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-zinc-500">
            No image
          </div>
        )}
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">Receipt</p>
            <p className="mt-1 text-base font-semibold text-zinc-100">
              {order.eventTitle}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-200">
            {priceLabel(order.amountPhp)}
          </div>
        </div>

        <div className="space-y-2 text-sm text-zinc-300">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-zinc-400" />
            <span>{order.receiptNo}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-zinc-400" />
            <span>{order.eventLocation || "TBA"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-400" />
            <span>{safeDateLabel(order.eventDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-zinc-400" />
            <span>{order.eventTime || "TBA"}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/20 p-3 text-sm text-zinc-300">
          <p>Tier: {order.tierName}</p>
          <p className="mt-1">Quantity: {order.qty}</p>
          <p className="mt-1">Payment: {order.paymentMethod}</p>
          <p className="mt-1">Status: {order.paymentStatus}</p>
        </div>

        <Button
          onClick={onView}
          disabled={loading}
          className="w-full rounded-2xl"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading receipt...
            </>
          ) : (
            <>
              <QrCode className="mr-2 h-4 w-4" />
              View Receipt & QR
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function TicketReceiptDialog({
  open,
  onOpenChange,
  data,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: TicketOrderResponse | null;
}) {
  const order = (data as any)?.order ?? {};
  const tickets = Array.isArray((data as any)?.tickets)
    ? (data as any).tickets
    : [];
  const qrCodes = Array.isArray((data as any)?.qrCodes)
    ? (data as any).qrCodes
    : tickets;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl rounded-2xl"
        aria-describedby="dashboard-ticket-receipt-description"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <QrCode className="h-5 w-5" />
            Purchased Ticket Receipt
          </DialogTitle>
          <DialogDescription id="dashboard-ticket-receipt-description">
            View the saved receipt details and QR tickets from your customer
            dashboard.
          </DialogDescription>
        </DialogHeader>

        {!data ? (
          <div className="rounded-2xl border border-white/10 p-4 text-sm text-zinc-500">
            No ticket data loaded.
          </div>
        ) : (
          <div className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
            <div className="rounded-2xl border p-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Receipt No</span>
                  <span className="font-semibold">
                    {order.receiptNo || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Event</span>
                  <span className="font-medium">
                    {order.eventTitle || "Untitled event"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Tier</span>
                  <span className="font-medium">{order.tierName || "N/A"}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Quantity</span>
                  <span className="font-medium">{order.qty ?? 0}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">
                    {priceLabel(order.amountPhp)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span className="font-medium">
                    {order.paymentMethod || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Payment Status</span>
                  <span className="font-medium">
                    {order.paymentStatus || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Purchased At</span>
                  <span className="font-medium">
                    {safeDateTimeLabel(order.createdAt || order.purchasedAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-medium">
                    {order.eventLocation || "TBA"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Date</span>
                  <span className="font-medium">
                    {safeDateLabel(order.eventDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Time</span>
                  <span className="font-medium">
                    {order.eventTime || "TBA"}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <QrCode className="h-4 w-4" />
                QR Tickets
              </h3>

              {qrCodes.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No QR tickets available.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {qrCodes.map((item: any, index: number) => {
                    const qrValue =
                      item?.qrCodeDataUrl ||
                      item?.qr_code_data_url ||
                      item?.qrCodeUrl ||
                      item?.qr_code_url ||
                      item?.qrImageUrl ||
                      item?.qr_image_url ||
                      item?.qrUrl ||
                      item?.qr_url ||
                      "";

                    const ticketCode =
                      item?.ticketCode ||
                      item?.ticket_code ||
                      item?.ticketNumber ||
                      item?.ticket_number ||
                      item?.code ||
                      `Ticket-${index + 1}`;

                    return (
                      <div
                        key={String(
                          item?.id ??
                            item?.ticketId ??
                            item?.ticketNumber ??
                            index,
                        )}
                        className="rounded-2xl border border-white/10 bg-white/5 p-4"
                      >
                        <p className="text-sm font-medium text-zinc-100">
                          {ticketCode}
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          Scan this QR at the event entrance.
                        </p>

                        <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-white p-3">
                          {qrValue ? (
                            <img
                              src={qrValue}
                              alt={`QR ${ticketCode}`}
                              className="mx-auto h-44 w-44 object-contain"
                            />
                          ) : (
                            <div className="flex h-44 items-center justify-center text-sm text-zinc-500">
                              No QR image
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function QuickAction({
  href,
  title,
  desc,
  icon,
}: {
  href: string;
  title: string;
  desc: string;
  icon: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
    >
      <div className="mt-0.5 rounded-xl border border-white/10 bg-white/5 p-2 text-zinc-200">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-zinc-100">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-400">{desc}</p>
      </div>

      <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500" />
    </Link>
  );
}
