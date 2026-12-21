import type { BadgeTone } from "@/components/ui/badge";
import type { Database } from "@/lib/supabase/database.types";

export type BookingStatus = Database["public"]["Enums"]["booking_status"];

export const bookingStatus: Record<BookingStatus, { label: string; tone: BadgeTone }> = {
  pending: {
    label: "Awaiting payment",
    tone: "warning"
  },
  confirmed: {
    label: "Confirmed",
    tone: "success"
  },
  completed: {
    label: "Completed",
    tone: "neutral"
  },
  no_show: {
    label: "No-show",
    tone: "danger"
  },
  cancelled: {
    label: "Cancelled",
    tone: "neutral"
  }
};
