"use client";

import { useMemo, useState } from "react";
import { CreditCard, Loader2, QrCode, Ticket } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  createTicketOrder,
  type TicketOrderResponse,
  type TicketTier,
} from "@/lib/ticketOrderApi";

type BuyTicketModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
  eventTitle: string;
  tiers: TicketTier[];
};

export default function BuyTicketModal({
  open,
  onOpenChange,
  eventId,
  eventTitle,
  tiers,
}: BuyTicketModalProps) {
  const [selectedTierId, setSelectedTierId] = useState("");
  const [qty, setQty] = useState(1);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"gcash" | "card" | "cash">(
    "gcash"
  );
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<TicketOrderResponse | null>(null);

  const selectedTier = useMemo(() => {
    return tiers.find((tier) => tier.id === selectedTierId) || null;
  }, [tiers, selectedTierId]);

  const available = useMemo(() => {
    if (!selectedTier) return 0;
    return Math.max(
      0,
      Number(selectedTier.available ?? selectedTier.capacity - selectedTier.sold)
    );
  }, [selectedTier]);

  const maxAllowedQty = useMemo(() => {
    return Math.max(1, Math.min(20, available || 20));
  }, [available]);

  const totalAmount = useMemo(() => {
    if (!selectedTier) return 0;
    return Number(selectedTier.price_php) * Number(qty || 0);
  }, [selectedTier, qty]);

  function resetForm() {
    setSelectedTierId("");
    setQty(1);
    setBuyerName("");
    setBuyerEmail("");
    setPaymentMethod("gcash");
    setSubmitting(false);
    setReceipt(null);
  }

  function handleClose() {
    onOpenChange(false);
    setTimeout(() => {
      resetForm();
    }, 200);
  }

  function handleQtyChange(value: string) {
    if (value.trim() === "") {
      setQty(1);
      return;
    }

    const parsed = Number(value);

    if (!Number.isFinite(parsed)) {
      setQty(1);
      return;
    }

    const normalized = Math.max(
      1,
      Math.min(20, Math.min(parsed, available || 20))
    );

    setQty(normalized);
  }

  async function handleSubmit() {
    if (!selectedTierId) {
      toast.error("Please select a ticket tier");
      return;
    }

    if (!buyerName.trim()) {
      toast.error("Buyer name is required");
      return;
    }

    if (!buyerEmail.trim()) {
      toast.error("Buyer email is required");
      return;
    }

    if (!qty || qty < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }

    if (qty > 20) {
      toast.error("Maximum 20 tickets per order");
      return;
    }

    if (qty > available) {
      toast.error(`Only ${available} ticket(s) left`);
      return;
    }

    try {
      setSubmitting(true);

      const result = await createTicketOrder({
        eventId,
        tierId: selectedTierId,
        qty,
        paymentMethod,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
      });

      if (!result.ok || !result.data) {
        toast.error(result.message || "Failed to create ticket order");
        return;
      }

      setReceipt(result.data);
      toast.success("Ticket order created successfully");
    } catch (error) {
      console.error("handleSubmit error:", error);
      toast.error("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) =>
        !submitting && (next ? onOpenChange(true) : handleClose())
      }
    >
      {!receipt ? (
        <DialogContent
          className="max-w-2xl rounded-2xl"
          aria-describedby="buy-ticket-description"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Ticket className="h-5 w-5" />
              Buy Ticket
            </DialogTitle>
            <DialogDescription id="buy-ticket-description">
              Select a ticket tier, enter the buyer details, choose the quantity,
              and confirm the purchase for {eventTitle}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Card className="rounded-2xl border">
              <CardContent className="space-y-2 p-4">
                <h3 className="text-base font-semibold">{eventTitle}</h3>
                <p className="text-sm text-muted-foreground">
                  Choose your ticket tier, quantity, and buyer details.
                </p>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <label className="text-sm font-medium">Ticket Tier</label>
              <Select
                value={selectedTierId}
                onValueChange={(value) => {
                  setSelectedTierId(value);
                  setQty(1);
                }}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select a ticket tier" />
                </SelectTrigger>
                <SelectContent>
                  {tiers.map((tier) => {
                    const tierAvailable = Math.max(
                      0,
                      Number(tier.available ?? tier.capacity - tier.sold)
                    );

                    return (
                      <SelectItem key={tier.id} value={tier.id}>
                        {tier.name} — ₱
                        {Number(tier.price_php).toLocaleString()} (
                        {tierAvailable} left)
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {selectedTier && (
              <Card className="rounded-2xl border">
                <CardContent className="grid gap-2 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tier</span>
                    <span className="font-medium">{selectedTier.name}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Price</span>
                    <span className="font-medium">
                      ₱{Number(selectedTier.price_php).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Available</span>
                    <span className="font-medium">{available}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Per order limit</span>
                    <span className="font-medium">20 max</span>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Buyer Name</label>
                <Input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Enter your name"
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Buyer Email</label>
                <Input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Quantity</label>
                <Input
                  type="number"
                  min={1}
                  max={maxAllowedQty}
                  value={qty}
                  onChange={(e) => handleQtyChange(e.target.value)}
                  className="rounded-xl"
                  disabled={!selectedTier}
                />
                <p className="text-xs text-muted-foreground">
                  Maximum {Math.min(20, available || 20)} ticket(s) for this
                  order.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Payment Method</label>
                <Select
                  value={paymentMethod}
                  onValueChange={(value: "gcash" | "card" | "cash") =>
                    setPaymentMethod(value)
                  }
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gcash">GCash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Card className="rounded-2xl border bg-muted/40">
              <CardContent className="flex items-center justify-between p-4">
                <span className="font-medium">Total</span>
                <span className="text-lg font-bold">
                  ₱{Number(totalAmount).toLocaleString()}
                </span>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={submitting}
                className="rounded-xl"
              >
                Cancel
              </Button>

              <Button
                onClick={handleSubmit}
                disabled={submitting || !selectedTierId}
                className="rounded-xl"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Confirm Purchase
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      ) : (
        <DialogContent
          className="max-w-2xl rounded-2xl"
          aria-describedby="virtual-receipt-description"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <QrCode className="h-5 w-5" />
              Virtual Receipt
            </DialogTitle>
            <DialogDescription id="virtual-receipt-description">
              Review your receipt details and the QR codes for your purchased
              tickets for {receipt.order.eventTitle}.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
            <Card className="rounded-2xl border">
              <CardContent className="space-y-2 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Receipt No</span>
                  <span className="font-semibold">
                    {receipt.order.receiptNo}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Event</span>
                  <span className="font-medium">
                    {receipt.order.eventTitle}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Tier</span>
                  <span className="font-medium">{receipt.order.tierName}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Quantity</span>
                  <span className="font-medium">{receipt.order.qty}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">
                    ₱{Number(receipt.order.pricePhp).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-bold">
                    ₱{Number(receipt.order.amountPhp).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Buyer</span>
                  <span className="font-medium">
                    {receipt.order.buyerName}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">
                    {receipt.order.buyerEmail}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Payment</span>
                  <span className="font-medium capitalize">
                    {receipt.order.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium capitalize">
                    {receipt.order.paymentStatus}
                  </span>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {receipt.tickets.map((ticket) => (
                <Card key={ticket.id} className="rounded-2xl border">
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">
                          Ticket #{ticket.ticketNumber}
                        </p>
                        <p className="break-all text-xs text-muted-foreground">
                          {ticket.id}
                        </p>
                      </div>
                      <span className="rounded-full border px-2 py-1 text-xs font-medium">
                        {ticket.status}
                      </span>
                    </div>

                    <div className="flex justify-center">
                      <img
                        src={ticket.qrCodeDataUrl}
                        alt={`QR Ticket ${ticket.ticketNumber}`}
                        className="h-48 w-48 rounded-xl border bg-white p-2"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-end">
              <Button onClick={handleClose} className="rounded-xl">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}