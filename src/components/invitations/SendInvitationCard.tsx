"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createInvitation } from "@/lib/invitationApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type EventOption = {
  id: string;
  title: string;
};

export function SendInvitationCard({
  recipientRole,
  recipientUserId,
  events,
}: {
  recipientRole: "artist" | "sessionist";
  recipientUserId: number;
  events: EventOption[];
}) {
  const [eventId, setEventId] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSend() {
    if (!eventId) {
      toast.error("Please select an event");
      return;
    }

    setSending(true);

    const res = await createInvitation({
      event_id: eventId,
      recipient_role: recipientRole,
      recipient_user_id: recipientUserId,
      message,
    });

    setSending(false);

    if (!res.ok) {
      toast.error(res.data?.message || "Failed to send invitation");
      return;
    }

    toast.success("Invitation sent successfully");
    setMessage("");
    setEventId("");
  }

  return (
    <Card className="rounded-3xl border-white/10 bg-white/3 text-white">
      <CardContent className="p-6">
        <h2 className="text-xl font-semibold">Invite to Event</h2>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="event-select"
              className="mb-2 block text-xs uppercase tracking-[0.25em] text-white/45"
            >
              Select Event
            </label>
            <select
              id="event-select"
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-white outline-none"
            >
              <option value="">Choose event</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.25em] text-white/45">
              Message
            </p>
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a short invitation message..."
              className="h-12 rounded-xl border-white/10 bg-black/40 text-white placeholder:text-white/30"
            />
          </div>

          <Button
            onClick={handleSend}
            disabled={sending}
            className="h-12 w-full rounded-xl"
          >
            {sending ? "Sending..." : "Send Invitation"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}