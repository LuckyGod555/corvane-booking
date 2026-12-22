"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/features/auth/session";
import { getStripe } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { createCheckoutSession, fulfillCheckout } from "./checkout";
import { requestOrigin } from "./origin";

export type BookingActionResult = {
  error?: string;
  message?: string;
};

const freeCancellationHours = 24;

const bookingId = z.uuid();

const loadOwnBooking = async (id: string, userId: string) => {
  const parsed = bookingId.safeParse(id);

  if (!parsed.success) {
    return null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select(
      "id, status, starts_at, hold_expires_at, stripe_checkout_session_id, stripe_payment_intent_id"
    )
    .eq("id", parsed.data)
    .eq("customer_id", userId)
    .maybeSingle();

  return data;
};

const holdActive = (holdExpiresAt: string | null) =>
  Boolean(holdExpiresAt && new Date(holdExpiresAt).getTime() > Date.now());

const resolvePayment = async (
  booking: NonNullable<Awaited<ReturnType<typeof loadOwnBooking>>>,
  email: string
): Promise<{ url: string } | BookingActionResult> => {
  if (!booking.stripe_checkout_session_id) {
    if (!holdActive(booking.hold_expires_at)) {
      return {
        error: "The hold for this booking has expired. Please book again."
      };
    }

    return {
      url: await createCheckoutSession({
        bookingId: booking.id,
        customerEmail: email,
        origin: await requestOrigin(),
        attempt: `retry-${Date.now()}`
      })
    };
  }

  const session = await getStripe().checkout.sessions.retrieve(booking.stripe_checkout_session_id);

  if (session.status === "complete") {
    const result = await fulfillCheckout(session.id);

    refresh();

    return result === "confirmed"
      ? {
          message: "Payment received. Your booking is confirmed."
        }
      : {
          error: "Payment received, but the slot was no longer available. It has been refunded."
        };
  }

  if (session.status === "open" && session.url) {
    return {
      url: session.url
    };
  }

  return {
    error: "The payment window for this booking has closed. Please book again."
  };
};

export const payBooking = async (id: string): Promise<BookingActionResult> => {
  const user = await requireUser("/account");
  const booking = await loadOwnBooking(id, user.id);

  if (!booking || booking.status !== "pending") {
    return {
      error: "This booking can't be paid any more."
    };
  }

  let result: { url: string } | BookingActionResult;

  try {
    result = await resolvePayment(booking, user.email);
  } catch {
    return {
      error: "Could not reach the payment provider. Please try again."
    };
  }

  if ("url" in result) {
    redirect(result.url);
  }

  return result;
};

const cancelPending = async (
  booking: NonNullable<Awaited<ReturnType<typeof loadOwnBooking>>>
): Promise<BookingActionResult> => {
  if (booking.stripe_checkout_session_id) {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(booking.stripe_checkout_session_id);

    if (session.status === "complete") {
      await fulfillCheckout(session.id);
      refresh();

      return {
        error:
          "This booking has just been paid, so it was confirmed. Cancel it again to get a refund."
      };
    }

    if (session.status === "open") {
      await stripe.checkout.sessions.expire(session.id);
    }
  }

  const { error } = await createAdminClient()
    .from("bookings")
    .update({
      status: "cancelled",
      cancelled_at: new Date().toISOString()
    })
    .eq("id", booking.id)
    .eq("status", "pending");

  if (error) {
    throw new Error("Failed to cancel the booking");
  }

  refresh();

  return {
    message: "Booking cancelled. The time slot is free again."
  };
};

const cancelConfirmed = async (
  booking: NonNullable<Awaited<ReturnType<typeof loadOwnBooking>>>
): Promise<BookingActionResult> => {
  const now = new Date();
  const hoursLeft = (new Date(booking.starts_at).getTime() - now.getTime()) / 3_600_000;

  if (hoursLeft < freeCancellationHours) {
    return {
      error: "Free cancellation ends 24 hours before the visit. Please call the shop."
    };
  }

  if (!booking.stripe_payment_intent_id) {
    return {
      error: "Payment details are missing for this booking."
    };
  }

  await getStripe().refunds.create(
    {
      payment_intent: booking.stripe_payment_intent_id,
      reason: "requested_by_customer"
    },
    {
      idempotencyKey: `refund-${booking.id}`
    }
  );

  const { error } = await createAdminClient()
    .from("bookings")
    .update({
      status: "cancelled",
      cancelled_at: now.toISOString(),
      refunded_at: now.toISOString()
    })
    .eq("id", booking.id)
    .eq("status", "confirmed");

  if (error) {
    throw new Error("Refund created, but the booking could not be updated");
  }

  refresh();

  return {
    message: "Booking cancelled. The full amount is refunded to your card."
  };
};

export const cancelBooking = async (id: string): Promise<BookingActionResult> => {
  const user = await requireUser("/account");
  const booking = await loadOwnBooking(id, user.id);

  if (!booking || (booking.status !== "pending" && booking.status !== "confirmed")) {
    return {
      error: "This booking can't be cancelled."
    };
  }

  try {
    return booking.status === "pending"
      ? await cancelPending(booking)
      : await cancelConfirmed(booking);
  } catch {
    refresh();

    return {
      error:
        "Something went wrong while cancelling. Refresh the page to see the current status; any refund already made will still arrive."
    };
  }
};
