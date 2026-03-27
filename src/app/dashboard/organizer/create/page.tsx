"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ImagePlus,
  Loader2,
  Music,
  Type,
  FileText,
  Clock3,
  Plus,
  Check,
  Building2,
  MapPinned,
  Navigation,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { toast } from "sonner";

import {
  getMetroManilaCities,
  getBarangaysByCityCode,
  type CityMunicipalityItem,
  type BarangayItem,
} from "@/lib/ph-locations";

import {
  searchStreetOrVenue,
  type GeoapifySuggestion,
} from "@/lib/address-search";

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
];

const TIME_OPTIONS = [
  "12:00 AM",
  "12:30 AM",
  "1:00 AM",
  "1:30 AM",
  "2:00 AM",
  "2:30 AM",
  "3:00 AM",
  "3:30 AM",
  "4:00 AM",
  "4:30 AM",
  "5:00 AM",
  "5:30 AM",
  "6:00 AM",
  "6:30 AM",
  "7:00 AM",
  "7:30 AM",
  "8:00 AM",
  "8:30 AM",
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
  "5:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
  "10:00 PM",
  "10:30 PM",
  "11:00 PM",
  "11:30 PM",
];

function onlyDigits(value: string, maxLength: number) {
  return value.replace(/\D/g, "").slice(0, maxLength);
}

function clampNumber(value: string, min: number, max: number) {
  if (!value) return "";
  const num = Number(value);
  if (Number.isNaN(num)) return "";
  return String(Math.min(Math.max(num, min), max));
}

function getDaysInMonth(year: string, month: string) {
  const y = Number(year);
  const m = Number(month);

  if (!y || !m || m < 1 || m > 12) return 31;
  return new Date(y, m, 0).getDate();
}

function pad2(value: string) {
  return value.padStart(2, "0");
}

function formatDateParts(year: string, month: string, day: string) {
  if (!year || !month || !day) return "";
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function isValidDateParts(year: string, month: string, day: string) {
  if (year.length !== 4) return false;
  if (month.length < 1 || month.length > 2) return false;
  if (day.length < 1 || day.length > 2) return false;

  const y = Number(year);
  const m = Number(month);
  const d = Number(day);

  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return false;
  if (m < 1 || m > 12) return false;

  const maxDay = getDaysInMonth(year, month);
  if (d < 1 || d > maxDay) return false;

  const test = new Date(y, m - 1, d);

  return (
    test.getFullYear() === y &&
    test.getMonth() === m - 1 &&
    test.getDate() === d
  );
}

function safeParseUser() {
  if (typeof window === "undefined") return null;

  try {
    const raw =
      localStorage.getItem("user") || sessionStorage.getItem("user") || null;

    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function convert12HourTo24Hour(time12: string) {
  if (!time12) return "";

  const match = time12.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  if (!match) return "";

  let hour = Number(match[1]);
  const minute = match[2];
  const meridiem = match[3].toUpperCase();

  if (meridiem === "AM") {
    if (hour === 12) hour = 0;
  } else {
    if (hour !== 12) hour += 12;
  }

  return `${String(hour).padStart(2, "0")}:${minute}:00`;
}

type DatePartsInputProps = {
  label: string;
  year: string;
  month: string;
  day: string;
  setYear: (value: string) => void;
  setMonth: (value: string) => void;
  setDay: (value: string) => void;
};

function DatePartsInput({
  label,
  year,
  month,
  day,
  setYear,
  setMonth,
  setDay,
}: DatePartsInputProps) {
  const hasAnyValue = year || month || day;
  const isValid = !hasAnyValue || isValidDateParts(year, month, day);

  return (
    <div>
      <label className="mb-2 block text-sm text-zinc-300">{label}</label>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3">
        <div className="grid grid-cols-3 gap-2">
          <Input
            inputMode="numeric"
            placeholder="YYYY"
            value={year}
            onChange={(e) => {
              const nextYear = onlyDigits(e.target.value, 4);
              setYear(nextYear);

              if (day) {
                const limitedDay = clampNumber(
                  day,
                  1,
                  getDaysInMonth(nextYear, month),
                );
                setDay(limitedDay);
              }
            }}
            className="border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
          />

          <Input
            inputMode="numeric"
            placeholder="MM"
            value={month}
            onChange={(e) => {
              const raw = onlyDigits(e.target.value, 2);

              if (!raw) {
                setMonth("");
                return;
              }

              const limitedMonth =
                raw.length === 1 ? raw : clampNumber(raw, 1, 12);

              setMonth(limitedMonth);

              if (day) {
                const limitedDay = clampNumber(
                  day,
                  1,
                  getDaysInMonth(year, limitedMonth),
                );
                setDay(limitedDay);
              }
            }}
            onBlur={() => {
              if (!month) return;
              setMonth(clampNumber(month, 1, 12));
            }}
            className="border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
          />

          <Input
            inputMode="numeric"
            placeholder="DD"
            value={day}
            onChange={(e) => {
              const raw = onlyDigits(e.target.value, 2);

              if (!raw) {
                setDay("");
                return;
              }

              const limit = getDaysInMonth(year, month);
              const limitedDay =
                raw.length === 1 ? raw : clampNumber(raw, 1, limit);

              setDay(limitedDay);
            }}
            onBlur={() => {
              if (!day) return;
              setDay(clampNumber(day, 1, getDaysInMonth(year, month)));
            }}
            className="border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
          />
        </div>

        <p className="mt-2 text-xs text-zinc-500">Format: YYYY / MM / DD</p>

        {!isValid && (
          <p className="mt-2 text-xs text-red-400">
            Please enter a valid date.
          </p>
        )}
      </div>
    </div>
  );
}

export default function OrganizerCreateEventPage() {
  const router = useRouter();
  const streetBoxRef = useRef<HTMLDivElement | null>(null);

  const [organizerId, setOrganizerId] = useState("");

  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");

  const [cities, setCities] = useState<CityMunicipalityItem[]>([]);
  const [barangays, setBarangays] = useState<BarangayItem[]>([]);

  const [cityCode, setCityCode] = useState("");
  const [cityName, setCityName] = useState("");
  const [barangayCode, setBarangayCode] = useState("");
  const [barangayName, setBarangayName] = useState("");

  const [streetQuery, setStreetQuery] = useState("");
  const [streetSuggestions, setStreetSuggestions] = useState<
    GeoapifySuggestion[]
  >([]);
  const [showStreetSuggestions, setShowStreetSuggestions] = useState(false);
  const [streetLoading, setStreetLoading] = useState(false);

  const [streetOrVenue, setStreetOrVenue] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [startYear, setStartYear] = useState("");
  const [startMonth, setStartMonth] = useState("");
  const [startDay, setStartDay] = useState("");

  const [endYear, setEndYear] = useState("");
  const [endMonth, setEndMonth] = useState("");
  const [endDay, setEndDay] = useState("");

  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [description, setDescription] = useState("");
  const [artistsInput, setArtistsInput] = useState("");
  const [poster, setPoster] = useState<File | null>(null);

  const [savingDraft, setSavingDraft] = useState(false);
  const [creatingTierFlow, setCreatingTierFlow] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [barangaysLoading, setBarangaysLoading] = useState(false);

  const parsedArtists = useMemo(() => {
    return artistsInput
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
  }, [artistsInput]);

  const startDate = useMemo(() => {
    return formatDateParts(startYear, startMonth, startDay);
  }, [startYear, startMonth, startDay]);

  const endDate = useMemo(() => {
    return formatDateParts(endYear, endMonth, endDay);
  }, [endYear, endMonth, endDay]);

  const finalLocationPreview = useMemo(() => {
    return [
      streetOrVenue || streetQuery,
      barangayName,
      cityName,
      "Metro Manila",
      "Philippines",
    ]
      .filter(Boolean)
      .join(", ");
  }, [streetOrVenue, streetQuery, barangayName, cityName]);

  const cityOptions = useMemo(() => {
    return cities.map((item) => ({
      value: item.code,
      label: item.name,
    }));
  }, [cities]);

  const barangayOptions = useMemo(() => {
    return barangays.map((item) => ({
      value: item.code,
      label: item.name,
    }));
  }, [barangays]);

  function getSafeOrganizerId() {
    return typeof organizerId === "string"
      ? organizerId.trim()
      : String(organizerId ?? "").trim();
  }

  function getEventDateValue() {
    return startDate || "";
  }
  function getTimeTextValue() {
    if (!startTime) return "";
    return endTime ? `${startTime} - ${endTime}` : startTime;
  }

  function getStartsAtValue() {
    const time24 = convert12HourTo24Hour(startTime);
    if (!startDate || !time24) return "";
    return `${startDate} ${time24}`;
  }

  function getEndsAtValue() {
    const time24 = convert12HourTo24Hour(endTime);
    if (!endDate || !time24) return "";
    return `${endDate} ${time24}`;
  }

  useEffect(() => {
    const user = safeParseUser();
    const rawId =
      user?.id ?? user?.user_id ?? user?.organizer_id ?? user?._id ?? "";

    setOrganizerId(typeof rawId === "string" ? rawId : String(rawId));
  }, []);

  useEffect(() => {
    async function loadCities() {
      try {
        setCitiesLoading(true);
        const data = await getMetroManilaCities();
        setCities(data);
      } catch (error) {
        console.error("loadCities error:", error);
        toast.error("Failed to load Metro Manila cities.");
      } finally {
        setCitiesLoading(false);
      }
    }

    loadCities();
  }, []);

  useEffect(() => {
    if (!cityCode) {
      setBarangays([]);
      setBarangayCode("");
      setBarangayName("");
      return;
    }

    async function loadBarangays() {
      try {
        setBarangaysLoading(true);
        const data = await getBarangaysByCityCode(cityCode);
        setBarangays(data);
      } catch (error) {
        console.error("loadBarangays error:", error);
        toast.error("Failed to load barangays.");
      } finally {
        setBarangaysLoading(false);
      }
    }

    loadBarangays();
  }, [cityCode]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        streetBoxRef.current &&
        !streetBoxRef.current.contains(event.target as Node)
      ) {
        setShowStreetSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!cityName || !barangayName || streetQuery.trim().length < 2) {
      setStreetSuggestions([]);
      setShowStreetSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setStreetLoading(true);

        const results = await searchStreetOrVenue({
          text: streetQuery,
          city: cityName,
          barangay: barangayName,
          limit: 6,
        });

        setStreetSuggestions(results);
        setShowStreetSuggestions(true);
      } catch (error) {
        console.error("street search error:", error);
        setStreetSuggestions([]);
        setShowStreetSuggestions(false);
      } finally {
        setStreetLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [streetQuery, cityName, barangayName]);

  useEffect(() => {
    if (
      isValidDateParts(startYear, startMonth, startDay) &&
      isValidDateParts(endYear, endMonth, endDay)
    ) {
      const nextStart = formatDateParts(startYear, startMonth, startDay);
      const nextEnd = formatDateParts(endYear, endMonth, endDay);

      if (nextEnd < nextStart) {
        setEndYear(startYear);
        setEndMonth(startMonth);
        setEndDay(startDay);
      }
    }
  }, [startYear, startMonth, startDay, endYear, endMonth, endDay]);

  function onPosterChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setPoster(file);
  }

  function handleCityChange(value: string) {
    const selected = cities.find((item) => item.code === value);

    setCityCode(value);
    setCityName(selected?.name ?? "");

    setBarangayCode("");
    setBarangayName("");
    setBarangays([]);

    setStreetQuery("");
    setStreetOrVenue("");
    setLocation("");
    setLatitude(null);
    setLongitude(null);
    setStreetSuggestions([]);
    setShowStreetSuggestions(false);
  }

  function handleBarangayChange(value: string) {
    const selected = barangays.find((item) => item.code === value);

    setBarangayCode(value);
    setBarangayName(selected?.name ?? "");

    setStreetQuery("");
    setStreetOrVenue("");
    setLocation("");
    setLatitude(null);
    setLongitude(null);
    setStreetSuggestions([]);
    setShowStreetSuggestions(false);
  }

  function handleStreetSelect(item: GeoapifySuggestion) {
    const formatted = item.properties?.formatted ?? "";
    const street =
      item.properties?.address_line1 || item.properties?.street || formatted;

    const lat = item.properties?.lat;
    const lon = item.properties?.lon;

    setStreetQuery(street);
    setStreetOrVenue(street);
    setLocation(
      formatted ||
        [street, barangayName, cityName, "Metro Manila", "Philippines"]
          .filter(Boolean)
          .join(", "),
    );
    setLatitude(typeof lat === "number" ? lat : null);
    setLongitude(typeof lon === "number" ? lon : null);
    setStreetSuggestions([]);
    setShowStreetSuggestions(false);
  }

  function validateRequiredFields() {
    const safeOrganizerId = getSafeOrganizerId();

    if (!safeOrganizerId) {
      toast.error("Organizer ID not found. Please log in again.");
      return false;
    }

    if (!title.trim()) {
      toast.error("Event title is required.");
      return false;
    }

    if (!genre.trim()) {
      toast.error("Genre is required.");
      return false;
    }

    if (!cityCode) {
      toast.error("City is required.");
      return false;
    }

    if (!barangayCode) {
      toast.error("Barangay is required.");
      return false;
    }

    if (!streetQuery.trim()) {
      toast.error("Street / venue is required.");
      return false;
    }

    if (!location.trim()) {
      toast.error("Please select a valid street / venue suggestion.");
      return false;
    }

    if (latitude === null || longitude === null) {
      toast.error("Please choose a street / venue from the suggestions.");
      return false;
    }

    if (!startYear || !startMonth || !startDay) {
      toast.error("Start date is required.");
      return false;
    }

    if (!isValidDateParts(startYear, startMonth, startDay)) {
      toast.error("Start date is invalid.");
      return false;
    }

    if (!endYear || !endMonth || !endDay) {
      toast.error("End date is required.");
      return false;
    }

    if (!isValidDateParts(endYear, endMonth, endDay)) {
      toast.error("End date is invalid.");
      return false;
    }

    if (!startTime.trim()) {
      toast.error("Start time is required.");
      return false;
    }

    if (!endTime.trim()) {
      toast.error("End time is required.");
      return false;
    }

    if (!description.trim()) {
      toast.error("Description is required.");
      return false;
    }

    if (endDate < startDate) {
      toast.error("End date cannot be earlier than start date.");
      return false;
    }

    return true;
  }

 async function createEventRequest(status: "draft" | "published") {
  const formData = new FormData();

  formData.append("title", title.trim());
  formData.append("genre", genre.trim());
  formData.append("location", location.trim());
  formData.append("description", description.trim());
  formData.append("artists", JSON.stringify(parsedArtists));
  formData.append("status", status);

  formData.append("event_date", getEventDateValue());
  formData.append("time_text", getTimeTextValue());
  formData.append("starts_at", getStartsAtValue());
  formData.append("ends_at", getEndsAtValue());

  formData.append("city_code", cityCode);
  formData.append("city", cityName);
  formData.append("barangay_code", barangayCode);
  formData.append("barangay", barangayName);
  formData.append("street", streetOrVenue || streetQuery);
  formData.append("location_name", location.trim());
  formData.append("latitude", latitude !== null ? String(latitude) : "");
  formData.append("longitude", longitude !== null ? String(longitude) : "");

 
  if (poster) {
    formData.append("poster", poster);
  }

  const res = await fetch(`${API_BASE.replace(/\/+$/, "")}/api/events`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const rawText = await res.text();
  let data: any = null;

  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = { raw: rawText };
  }

  console.log("[createEventRequest] status:", res.status);
  console.log("[createEventRequest] response:", data);

  if (!res.ok) {
    throw new Error(
      data?.message ||
        `Failed to create event (HTTP ${res.status})`
    );
  }

  if (!data?.event_id) {
    throw new Error("Event created but no event_id was returned.");
  }

  return data;
}

  async function handleSaveDraft() {
    try {
      const safeOrganizerId = getSafeOrganizerId();

      if (!safeOrganizerId) {
        toast.error("Organizer ID not found. Please log in again.");
        return;
      }

      setSavingDraft(true);
      await createEventRequest("draft");

      toast.success("Draft saved.");
      router.push("/dashboard/organizer");
      router.refresh();
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Something went wrong");
    } finally {
      setSavingDraft(false);
    }
  }

  /* async function handleCreateAndContinueToTiers() {
    try {
      if (!validateRequiredFields()) return;

      setCreatingTierFlow(true);
      const data = await createEventRequest("draft");
      const eventId = data?.event_id;

      if (!eventId) {
        throw new Error("Event created but no event_id was returned.");
      }

      toast.success("Event created. Continue to tiers.");
      router.push(`/dashboard/organizer/${eventId}/tier`);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Something went wrong");
    } finally {
      setCreatingTierFlow(false);
    }
  } */
async function handleCreateAndContinueToTiers() {
  try {
    if (!validateRequiredFields()) return;
    if (creatingTierFlow || savingDraft) return;

    setCreatingTierFlow(true);

    const data = await createEventRequest("draft");
    const eventId = String(data?.event_id || "").trim();

    if (!eventId) {
      throw new Error("Event created but no event_id was returned.");
    }

    console.log("[tier-flow] pushing to:", `/dashboard/organizer/${eventId}/tier`);

    toast.success("Event created. Continue to tiers.");
    router.push(`/dashboard/organizer/${eventId}/tier`);
  } catch (e: any) {
    console.error("[handleCreateAndContinueToTiers]", e);
    toast.error(e?.message || "Something went wrong");
  } finally {
    setCreatingTierFlow(false);
  }
}

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">ORGANIZER PORTAL</p>
            <h1 className="mt-1 text-2xl font-semibold">Create new event</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Build your event draft first, then add tiers and publish.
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
                <span className="text-xs text-zinc-500">Step 1 of 2</span>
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
                  <label
                    htmlFor="genre"
                    className="mb-2 block text-sm text-zinc-300"
                  >
                    Genre
                  </label>
                  <div className="relative">
                    <Music className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <select
                      id="genre"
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

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-zinc-300">
                      City / Municipality
                    </label>

                    <SearchableSelect
                      value={cityCode}
                      onChange={handleCityChange}
                      options={cityOptions}
                      disabled={citiesLoading}
                      placeholder={
                        citiesLoading
                          ? "Loading cities..."
                          : cities.length
                            ? "Select or search city"
                            : "No cities found"
                      }
                      searchPlaceholder="Search city..."
                      emptyText="No city found."
                      icon={<Building2 className="h-4 w-4 text-zinc-500" />}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-zinc-300">
                      Barangay
                    </label>

                    <SearchableSelect
                      value={barangayCode}
                      onChange={handleBarangayChange}
                      options={barangayOptions}
                      disabled={!cityCode || barangaysLoading}
                      placeholder={
                        !cityCode
                          ? "Select city first"
                          : barangaysLoading
                            ? "Loading barangays..."
                            : "Select or search barangay"
                      }
                      searchPlaceholder="Search barangay..."
                      emptyText="No barangay found."
                      icon={<MapPinned className="h-4 w-4 text-zinc-500" />}
                    />
                  </div>
                </div>

                <div ref={streetBoxRef}>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Street / Venue / Landmark
                  </label>

                  <div className="relative">
                    <Navigation className="absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <Input
                      value={streetQuery}
                      onChange={(e) => {
                        setStreetQuery(e.target.value);
                        setStreetOrVenue("");
                        setLocation("");
                        setLatitude(null);
                        setLongitude(null);
                      }}
                      onFocus={() => {
                        if (streetSuggestions.length > 0) {
                          setShowStreetSuggestions(true);
                        }
                      }}
                      disabled={!cityCode || !barangayCode}
                      placeholder={
                        !cityCode || !barangayCode
                          ? "Select city and barangay first"
                          : "Type street, venue, or landmark"
                      }
                      className="border-zinc-800 bg-zinc-900 pl-10 pr-10 text-zinc-100 placeholder:text-zinc-500 disabled:opacity-60"
                    />

                    {streetLoading && (
                      <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-zinc-500" />
                    )}

                    {showStreetSuggestions && streetSuggestions.length > 0 && (
                      <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl">
                        {streetSuggestions.map((item, index) => {
                          const formatted =
                            item.properties?.formatted ?? "Unknown result";
                          const line1 =
                            item.properties?.address_line1 ||
                            item.properties?.street ||
                            formatted;

                          return (
                            <button
                              key={`${formatted}-${index}`}
                              type="button"
                              onClick={() => handleStreetSelect(item)}
                              className="block w-full border-b border-zinc-800 px-4 py-3 text-left last:border-b-0 hover:bg-zinc-900"
                            >
                              <p className="text-sm font-medium text-zinc-100">
                                {line1}
                              </p>
                              <p className="mt-1 text-xs text-zinc-500">
                                {formatted}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {latitude !== null && longitude !== null ? (
                      <span className="inline-flex items-center rounded-full border border-emerald-800 bg-emerald-950/40 px-2.5 py-1 text-xs text-emerald-300">
                        <Check className="mr-1 h-3.5 w-3.5" />
                        Exact place selected
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-500">
                        Choose one suggestion so exact coordinates can be saved.
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DatePartsInput
                    label="Start date"
                    year={startYear}
                    month={startMonth}
                    day={startDay}
                    setYear={setStartYear}
                    setMonth={setStartMonth}
                    setDay={setStartDay}
                  />

                  <DatePartsInput
                    label="End date"
                    year={endYear}
                    month={endMonth}
                    day={endDay}
                    setYear={setEndYear}
                    setMonth={setEndMonth}
                    setDay={setEndDay}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="startTime"
                      className="mb-2 block text-sm text-zinc-300"
                    >
                      Start time
                    </label>
                    <div className="relative">
                      <Clock3 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <select
                        id="startTime"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="h-10 w-full rounded-md border border-zinc-800 bg-zinc-900 pl-10 pr-3 text-sm text-zinc-100 outline-none"
                      >
                        <option value="">Select start time</option>
                        {TIME_OPTIONS.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="endTime"
                      className="mb-2 block text-sm text-zinc-300"
                    >
                      End time
                    </label>
                    <div className="relative">
                      <Clock3 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <select
                        id="endTime"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="h-10 w-full rounded-md border border-zinc-800 bg-zinc-900 pl-10 pr-3 text-sm text-zinc-100 outline-none"
                      >
                        <option value="">Select end time</option>
                        {TIME_OPTIONS.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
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
                    placeholder="Comma separated, e.g. Zack, Riza, 7th Note"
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
                      placeholder="Describe the event..."
                      rows={6}
                      className="w-full rounded-md border border-zinc-800 bg-zinc-900 py-3 pl-10 pr-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Poster
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-4 hover:bg-zinc-900">
                    <ImagePlus className="h-5 w-5 text-zinc-400" />
                    <div className="min-w-0">
                      <p className="text-sm text-zinc-200">
                        {poster ? poster.name : "Upload poster"}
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
                    <p>{finalLocationPreview || "No location yet"}</p>
                    <p>
                      {startDate
                        ? endDate && endDate !== startDate
                          ? `${startDate} to ${endDate}`
                          : startDate
                        : "No date yet"}
                    </p>
                    <p>
                      {startTime
                        ? endTime
                          ? `${startTime} - ${endTime}`
                          : startTime
                        : "No time yet"}
                    </p>
                  </div>

                  {(latitude !== null || longitude !== null) && (
                    <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-xs text-zinc-400">
                      <p>Latitude: {latitude ?? "-"}</p>
                      <p>Longitude: {longitude ?? "-"}</p>
                    </div>
                  )}

                  <p className="mt-4 text-xs text-zinc-500 line-clamp-4">
                    {description ||
                      "Your description preview will appear here."}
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
                    onClick={handleSaveDraft}
                    disabled={savingDraft || creatingTierFlow}
                    variant="outline"
                    className="w-full border-zinc-800 bg-transparent text-white hover:bg-zinc-900"
                  >
                    {savingDraft ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="mr-2 h-4 w-4" />
                    )}
                    Save as Draft
                  </Button>

                  <Button
                    onClick={handleCreateAndContinueToTiers}
                    disabled={savingDraft || creatingTierFlow}
                    className="w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                  >
                    {creatingTierFlow ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CalendarDays className="mr-2 h-4 w-4" />
                    )}
                    Create and Continue to Tiers
                  </Button>
                </div>

                <p className="mt-4 text-xs text-zinc-500">
                  Recommended flow: save draft, add ticket tiers, then publish.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
