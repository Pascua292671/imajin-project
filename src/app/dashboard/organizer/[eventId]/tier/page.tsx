"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Trash2, TicketPlus, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

type Tier = {
  id: string | number;
  name: string;
  price_php: number;
  capacity: number;
  sold: number;
};

const TIER_OPTIONS = [
  "VIP",
  "SVIP",
  "General Admission",
  "Regular",
  "Common",
  "Early Bird",
  "Standing",
  "Seated",
  "Balcony",
  "Custom",
];

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
}

function buildHeaders(extra?: HeadersInit): HeadersInit {
  const token = getToken();

  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

function extractTiers(payload: any): Tier[] {
  if (Array.isArray(payload)) return payload;

  if (Array.isArray(payload?.tiers)) return payload.tiers;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.rows)) return payload.rows;

  return [];
}

export default function EventTiersPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = String(params.eventId ?? "");

  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingTier, setAddingTier] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [deletingTierId, setDeletingTierId] = useState<string | number | null>(
    null
  );

  const [tierType, setTierType] = useState("VIP");
  const [customName, setCustomName] = useState("");
  const [price, setPrice] = useState("");
  const [capacity, setCapacity] = useState("");

  const finalTierName = useMemo(() => {
    return tierType === "Custom" ? customName.trim() : tierType.trim();
  }, [tierType, customName]);

  async function loadTiers() {
    if (!eventId) return;

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/events/${eventId}/tiers`, {
        method: "GET",
        credentials: "include",
        headers: buildHeaders(),
        cache: "no-store",
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load tiers");
      }

      const extracted = extractTiers(data);
      setTiers([...extracted].reverse());
    } catch (e: any) {
      toast.error(e?.message || "Failed to load tiers");
      setTiers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (eventId) {
      loadTiers();
    }
  }, [eventId]);

  async function addTier() {
    if (!eventId) {
      toast.error("Missing event ID");
      return;
    }

    if (!finalTierName) {
      toast.error("Please choose or enter a tier name");
      return;
    }

    const parsedPrice = Number(price);
    const parsedCapacity = Number(capacity);

    if (!price.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error("Please enter a valid price");
      return;
    }

    if (
      !capacity.trim() ||
      Number.isNaN(parsedCapacity) ||
      parsedCapacity <= 0
    ) {
      toast.error("Please enter a valid capacity");
      return;
    }

    try {
      setAddingTier(true);

      const res = await fetch(`${API_BASE}/api/events/${eventId}/tiers`, {
        method: "POST",
        credentials: "include",
        headers: buildHeaders({
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          name: finalTierName,
          price_php: parsedPrice,
          capacity: parsedCapacity,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to add tier");
      }

      toast.success(data?.message || "Tier added");

      setTierType("VIP");
      setCustomName("");
      setPrice("");
      setCapacity("");

      if (data?.tier) {
        setTiers((prev) => [data.tier, ...prev]);
      } else {
        await loadTiers();
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to add tier");
    } finally {
      setAddingTier(false);
    }
  }

  async function deleteTier(id: string | number) {
    try {
      setDeletingTierId(id);

      const res = await fetch(`${API_BASE}/api/tiers/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: buildHeaders(),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Delete failed");
      }

      setTiers((prev) => prev.filter((t) => String(t.id) !== String(id)));
      toast.success(data?.message || "Tier deleted");
    } catch (e: any) {
      toast.error(e?.message || "Delete failed");
    } finally {
      setDeletingTierId(null);
    }
  }

  async function publishEvent() {
    if (!eventId) {
      toast.error("Missing event ID");
      return;
    }

    if (tiers.length === 0) {
      toast.error("Add at least one ticket tier before publishing");
      return;
    }

    try {
      setPublishing(true);

      const res = await fetch(`${API_BASE}/api/events/${eventId}/publish`, {
        method: "PATCH",
        credentials: "include",
        headers: buildHeaders(),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Publish failed");
      }

      toast.success(data?.message || "Event published");
      router.push("/dashboard/organizer");
    } catch (e: any) {
      toast.error(e?.message || "Publish failed");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] p-6 text-zinc-100">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-2 text-2xl font-semibold">Manage Ticket Tiers</h1>
        <p className="mb-6 text-sm text-zinc-400">Event ID: {eventId}</p>

        <Card className="border-zinc-800 bg-zinc-950/60">
          <CardContent className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-white">
              Existing Tiers
            </h2>

            <Separator className="mb-4 bg-zinc-800" />

            {loading ? (
              <p className="text-sm text-zinc-400">Loading tiers...</p>
            ) : tiers.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No tiers yet. Add your first ticket tier.
              </p>
            ) : (
              <div className="space-y-3">
                {tiers.map((tier) => (
                  <div
                    key={String(tier.id)}
                    className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/30 p-3"
                  >
                    <div>
                      <p className="font-medium">{tier.name}</p>
                      <p className="text-xs text-zinc-400">
                        ₱{Number(tier.price_php).toLocaleString()} • Capacity{" "}
                        {tier.capacity} • Sold {tier.sold ?? 0}
                      </p>
                    </div>

                    <Button
                      variant="outline"
                      className="border-red-900 text-red-300 hover:bg-red-950"
                      onClick={() => deleteTier(tier.id)}
                      disabled={deletingTierId === tier.id}
                    >
                      {deletingTierId === tier.id ? (
                        <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="mr-1 h-4 w-4" />
                      )}
                      Delete
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6 border-zinc-800 bg-zinc-950/60">
          <CardContent className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-white">
              Add Ticket Tier
            </h2>

            <Separator className="mb-4 bg-zinc-800" />

            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <label
                  htmlFor="ticketType"
                  className="mb-2 block text-sm text-zinc-300"
                >
                  Ticket type
                </label>
                <select
                  id="ticketType"
                  value={tierType}
                  onChange={(e) => setTierType(e.target.value)}
                  className="h-10 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-100 outline-none"
                >
                  {TIER_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Price (PHP)
                </label>
                <Input
                  className="border-zinc-800 bg-zinc-900 text-white"
                  placeholder="e.g. 500"
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Capacity
                </label>
                <Input
                  className="border-zinc-800 bg-zinc-900 text-white"
                  placeholder="e.g. 100"
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                />
              </div>
            </div>

            {tierType === "Custom" && (
              <div className="mt-3">
                <label className="mb-2 block text-sm text-zinc-300">
                  Custom ticket name
                </label>
                <Input
                  className="border-zinc-800 bg-zinc-900 text-white"
                  placeholder="Enter custom tier name"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                />
              </div>
            )}

            <Button
              className="mt-4 bg-white text-black hover:bg-red-500 hover:text-white"
              onClick={addTier}
              disabled={addingTier}
            >
              {addingTier ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <TicketPlus className="mr-2 h-4 w-4" />
              )}
              Add Tier
            </Button>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end">
          <Button
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={publishEvent}
            disabled={publishing}
          >
            {publishing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="mr-2 h-4 w-4" />
            )}
            Publish Event
          </Button>
        </div>
      </div>
    </div>
  );
}