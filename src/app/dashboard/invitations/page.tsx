"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getReceivedInvitations, updateInvitationStatus } from "@/lib/invitationApi";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ReceivedInvitationsPage() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);

  async function load() {
    setLoading(true);
    const res = await getReceivedInvitations();

    if (!res.ok) {
      toast.error(res.data?.message || "Failed to load invitations");
      setItems([]);
      setLoading(false);
      return;
    }

    setItems(res.data?.items || []);
    setLoading(false);
  }

  async function handleStatus(id: number, status: "accepted" | "rejected") {
    const res = await updateInvitationStatus(id, status);

    if (!res.ok) {
      toast.error(res.data?.message || "Failed to update invitation");
      return;
    }

    toast.success(`Invitation ${status}`);
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen bg-black px-4 py-8 text-white md:px-6">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-6 text-3xl font-bold">Received Invitations</h1>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/3 px-4 py-8 text-center text-white/55">
            No invitations yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card
                key={item.id}
                className="rounded-3xl border-white/10 bg-[#0b0b0b] text-white"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h2 className="text-xl font-semibold">{item.event_title || "Untitled event"}</h2>
                      <p className="mt-1 text-sm text-white/55">
                        From organizer: {item.Organization_rep || item.organizer_username}
                      </p>
                      <p className="mt-3 text-sm text-white/70">
                        {item.message || "No message provided."}
                      </p>
                      <p className="mt-3 text-xs uppercase tracking-[0.25em] text-white/40">
                        Status: {item.status}
                      </p>
                    </div>

                    {item.status === "pending" && (
                      <div className="flex gap-3">
                        <Button
                          onClick={() => handleStatus(item.id, "accepted")}
                          className="rounded-xl"
                        >
                          Accept
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleStatus(item.id, "rejected")}
                          className="rounded-xl border-white/10 bg-transparent text-white hover:bg-white/6"
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}