"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { safeNext } from "@/features/auth/safe-next";
import { getCurrentUser } from "@/features/auth/session";
import { createCheckoutSession } from "@/features/payments/checkout";
import { requestOrigin } from "@/features/payments/origin";
import { createClient } from "@/lib/supabase/server";

const bookingSchema = z.object({
  serviceId: z.uuid(),
  barberId: z.uuid().nullable(),
  startsAt: z.iso.datetime({
    offset: true
  }),
  returnTo: z.string()
});

export type StartBookingInput = z.infer<typeof bookingSchema>;

export type StartBookingResult = {
  error: string;
  reloadSlots?: boolean;
};

const errorMessages: Record<string, string> = {
  slot_unavailable: "This time was just taken. Please pick another slot.",
  too_many_holds:
    "You already have 3 unpaid bookings on hold. Pay for one or wait 30 minutes for the holds to expire.",
  invalid_time: "This time is no longer available for booking.",
  service_not_found: "This service is not available any more."
};

export const startBooking = async (input: StartBookingInput): Promise<StartBookingResult> => {
  const parsed = bookingSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error: "Please choose a service, a time and try again."
    };
  }

  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(safeNext(parsed.data.returnTo))}`);
  }

  const supabase = await createClient();
  const { data: bookingId, error } = await supabase.rpc("create_booking", {
    p_service_id: parsed.data.serviceId,
    p_starts_at: parsed.data.startsAt,
    ...(parsed.data.barberId ? { p_barber_id: parsed.data.barberId } : {})
  });

  if (error) {
    const code = Object.keys(errorMessages).find((key) => error.message.includes(key));

    return {
      error: code ? errorMessages[code] : "Could not create the booking. Please try again.",
      reloadSlots: code === "slot_unavailable" || code === "invalid_time"
    };
  }

  const origin = await requestOrigin();
  let checkoutUrl: string;

  try {
    checkoutUrl = await createCheckoutSession({
      bookingId,
      customerEmail: user.email,
      origin
    });
  } catch {
    return {
      error:
        "Your slot is held, but the payment page could not be opened. Try again from My bookings."
    };
  }

  redirect(checkoutUrl);
};
