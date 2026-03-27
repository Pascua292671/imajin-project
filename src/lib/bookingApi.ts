const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

const BASE_URL = API_BASE.replace(/\/+$/, "");

type ApiResponse<T = any> = {
  ok: boolean;
  status: number;
  data: T | null;
};

async function parseJsonSafe(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    cache: "no-store",
    ...options,
  });

  const data = await parseJsonSafe(res);

  return {
    ok: res.ok,
    status: res.status,
    data,
  };
}

export type BookingStatus = "reserved" | "booked" | "cancelled";

export function createBooking(payload: {
  event_id: string;
  quantity?: number;
}) {
  return apiRequest<{
    message?: string;
    booking?: {
      id: number;
      booking_code: string;
      event_id: string;
      customer_id: number;
      quantity: number;
      total_price: number;
      status: BookingStatus;
    };
  }>("/api/bookings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function getMyBookings(status?: BookingStatus) {
  const url = new URL(`${BASE_URL}/api/bookings/my`);

  if (status) {
    url.searchParams.set("status", status);
  }

  return fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  }).then(async (res) => {
    const data = await parseJsonSafe(res);

    return {
      ok: res.ok,
      status: res.status,
      data,
    } as ApiResponse<{
      bookings?: Array<{
        id: number;
        booking_code: string;
        event_id: string;
        customer_id: number;
        quantity: number;
        total_price: number;
        status: BookingStatus;
        reserved_at: string | null;
        booked_at: string | null;
        created_at: string;
        updated_at: string;
        event: {
          id: string;
          title: string;
          genre: string;
          image: string;
          location: string;
          date: string | null;
          end_date?: string | null;
          time: string;
          end_time?: string | null;
          description: string;
        };
      }>;
      message?: string;
    }>;
  });
}

export function confirmBooking(bookingId: number) {
  return apiRequest<{
    message?: string;
    booking?: {
      id: number;
      status: BookingStatus;
    };
  }>(`/api/bookings/${bookingId}/confirm`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
  });
}