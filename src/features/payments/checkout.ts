import "server-only";
import type Stripe from "stripe";
import { formatShopDate, formatShopTime } from "@/lib/format";
import { getStripe } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/admin";

const sessionLifetimeSeconds = 30 * 60;

type CheckoutInput = {
  bookingId: string;
  customerEmail: string;
  origin: string;
  attempt?: string;
};

const ensure = ({ error }: { error: unknown }, message: string) => {
  if (error) {
    throw new Error(message);
  }
};

export const createCheckoutSession = async ({
  bookingId,
  customerEmail,
  origin,
  attempt = "first"
}: CheckoutInput) => {
  const admin = createAdminClient();
  const { data: booking, error } = await admin
    .from("bookings")
    .select("id, starts_at, price_cents, services(name), barbers(name)")
    .eq("id", bookingId)
    .single();

  if (error) {
    throw new Error("Booking not found");
  }

  const session = await getStripe().checkout.sessions.create(
    {
      mode: "payment",
      adaptive_pricing: {
        enabled: false
      },
      allowed_payment_method_types: ["card"],
      submit_type: "book",
      locale: "en",
      ...(customerEmail ? { customer_email: customerEmail } : {}),
      client_reference_id: booking.id,
      metadata: {
        booking_id: booking.id
      },
      payment_intent_data: {
        metadata: {
          booking_id: booking.id
        }
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: booking.price_cents,
            product_data: {
              name: `${booking.services.name} with ${booking.barbers.name}`,
              description: `${formatShopDate(booking.starts_at)}, ${formatShopTime(booking.starts_at)} ET · Corvane Barber Co.`
            }
          }
        }
      ],
      expires_at: Math.floor(Date.now() / 1000) + sessionLifetimeSeconds,
      success_url: `${origin}/book/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/account?payment=cancelled`
    },
    {
      idempotencyKey: `checkout-${booking.id}-${attempt}`
    }
  );

  ensure(
    await admin
      .from("bookings")
      .update({
        stripe_checkout_session_id: session.id
      })
      .eq("id", booking.id),
    "Failed to save the checkout session"
  );

  if (!session.url) {
    throw new Error("Checkout session has no URL");
  }

  return session.url;
};

const paymentIntentId = (session: Stripe.Checkout.Session) =>
  typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;

export type FulfillmentResult = "confirmed" | "processing" | "refunded" | "unknown";

export const fulfillCheckout = async (sessionId: string): Promise<FulfillmentResult> => {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const bookingId = session.metadata?.booking_id;

  if (!bookingId) {
    return "unknown";
  }

  if (session.payment_status !== "paid") {
    return "processing";
  }

  const admin = createAdminClient();
  const paymentIntent = paymentIntentId(session) ?? null;
  const { data: confirmed, error } = await admin
    .from("bookings")
    .update({
      status: "confirmed",
      stripe_payment_intent_id: paymentIntent,
      hold_expires_at: null
    })
    .eq("id", bookingId)
    .eq("status", "pending")
    .select("id");

  if (error) {
    throw new Error("Failed to confirm the booking");
  }

  if (confirmed.length) {
    return "confirmed";
  }

  const { data: booking, error: readError } = await admin
    .from("bookings")
    .select("status, refunded_at")
    .eq("id", bookingId)
    .maybeSingle();

  if (readError) {
    throw new Error("Failed to read the booking");
  }

  if (!booking || booking.status !== "cancelled") {
    return booking ? "confirmed" : "unknown";
  }

  if (!booking.refunded_at && paymentIntent) {
    await stripe.refunds.create(
      {
        payment_intent: paymentIntent,
        reason: "requested_by_customer"
      },
      {
        idempotencyKey: `refund-lost-hold-${bookingId}`
      }
    );
    ensure(
      await admin
        .from("bookings")
        .update({
          refunded_at: new Date().toISOString(),
          stripe_payment_intent_id: paymentIntent
        })
        .eq("id", bookingId),
      "Failed to record the refund"
    );
  }

  return "refunded";
};

export const releaseExpiredCheckout = async (session: Stripe.Checkout.Session) => {
  const bookingId = session.metadata?.booking_id;

  if (!bookingId) {
    return;
  }

  ensure(
    await createAdminClient()
      .from("bookings")
      .update({
        status: "cancelled",
        cancelled_at: new Date().toISOString()
      })
      .eq("id", bookingId)
      .eq("status", "pending"),
    "Failed to release the booking"
  );
};

export const markRefunded = async (charge: Stripe.Charge) => {
  const paymentIntent =
    typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;

  if (!paymentIntent || !charge.refunded) {
    return;
  }

  const now = new Date().toISOString();
  const admin = createAdminClient();

  ensure(
    await admin
      .from("bookings")
      .update({
        refunded_at: now
      })
      .eq("stripe_payment_intent_id", paymentIntent)
      .is("refunded_at", null),
    "Failed to record the refund"
  );
  ensure(
    await admin
      .from("bookings")
      .update({
        status: "cancelled",
        cancelled_at: now
      })
      .eq("stripe_payment_intent_id", paymentIntent)
      .eq("status", "confirmed"),
    "Failed to cancel the refunded booking"
  );
};
