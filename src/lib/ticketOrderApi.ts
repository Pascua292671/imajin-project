export type TicketTier = {
  id: string;
  event_id: string;
  name: string;
  price_php: number;
  capacity: number;
  sold: number;
  available?: number;
};

export type CreateTicketOrderPayload = {
  eventId: string;
  tierId: string;
  qty: number;
  paymentMethod: "gcash" | "card" | "cash";
  buyerName?: string;
  buyerEmail?: string;
};

export type TicketOrderResponse = {
  message: string;
  order: {
    id: string;
    receiptNo: string;
    eventId: string;
    eventTitle: string;
    eventLocation?: string | null;
    eventDate?: string | null;
    eventTime?: string | null;
    eventImage?: string | null;
    tierId: string;
    tierName: string;
    qty: number;
    pricePhp: number;
    amountPhp: number;
    buyerName: string;
    buyerEmail: string;
    paymentMethod: "gcash" | "card" | "cash";
    paymentStatus: string;
    createdAt?: string;
  };
  tickets: Array<{
    id: string;
    ticketNumber: number;
    orderId: string;
    eventId: string;
    tierId: string;
    status: string;
    checkedInAt?: string | null;
    qrToken: string;
    qrCodeDataUrl: string;
  }>;
};

export type MyTicketOrderItem = {
  id: string;
  receiptNo: string;
  eventId: string;
  eventTitle: string;
  eventLocation?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  eventImage?: string | null;
  tierId: string;
  tierName: string;
  qty: number;
  pricePhp: number;
  amountPhp: number;
  buyerName: string;
  buyerEmail: string;
  paymentMethod: "gcash" | "card" | "cash";
  paymentStatus: string;
  createdAt: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export async function getEventTicketTiers(eventId: string): Promise<{
  ok: boolean;
  tiers?: TicketTier[];
  message?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/ticket-tiers/${eventId}`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ok: false,
        message: data?.message || "Failed to load ticket tiers",
      };
    }

    return {
      ok: true,
      tiers: Array.isArray(data?.tiers) ? data.tiers : [],
    };
  } catch (error) {
    console.error("getEventTicketTiers error:", error);
    return {
      ok: false,
      message: "Network error while loading ticket tiers",
    };
  }
}

export async function getMyTicketOrders(): Promise<{
  ok: boolean;
  orders?: MyTicketOrderItem[];
  message?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/ticket-orders/my`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ok: false,
        message: data?.message || "Failed to load ticket orders",
      };
    }

    return {
      ok: true,
      orders: Array.isArray(data?.orders) ? data.orders : [],
    };
  } catch (error) {
    console.error("getMyTicketOrders error:", error);
    return {
      ok: false,
      message: "Network error while loading ticket orders",
    };
  }
}

export async function getTicketOrderById(orderId: string): Promise<{
  ok: boolean;
  data?: TicketOrderResponse;
  message?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/ticket-orders/${orderId}`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ok: false,
        message: data?.message || "Failed to load ticket order details",
      };
    }

    return {
      ok: true,
      data,
    };
  } catch (error) {
    console.error("getTicketOrderById error:", error);
    return {
      ok: false,
      message: "Network error while loading ticket details",
    };
  }
}

export async function createTicketOrder(
  payload: CreateTicketOrderPayload
): Promise<{ ok: boolean; data?: TicketOrderResponse; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/ticket-orders`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ok: false,
        message: data?.message || "Failed to create ticket order",
      };
    }

    return {
      ok: true,
      data,
    };
  } catch (error) {
    console.error("createTicketOrder error:", error);
    return {
      ok: false,
      message: "Network error while creating ticket order",
    };
  }
}