import type Stripe from "stripe";
import {
  fulfillCheckout,
  markRefunded,
  releaseExpiredCheckout
} from "@/features/payments/checkout";
import { getStripe } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/admin";

const handleEvent = async (event: Stripe.Event) => {
  switch (event.type) {
    case "checkout.session.completed":
      await fulfillCheckout(event.data.object.id);
      break;
    case "checkout.session.expired":
      await releaseExpiredCheckout(event.data.object);
      break;
    case "charge.refunded":
      await markRefunded(event.data.object);
      break;
    default:
      break;
  }
};

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");

  if (!secret || !signature) {
    return new Response("Missing signature", {
      status: 400
    });
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Invalid signature", {
      status: 400
    });
  }

  const admin = createAdminClient();
  const { data: processed } = await admin
    .from("stripe_events")
    .select("id")
    .eq("id", event.id)
    .maybeSingle();

  if (processed) {
    return Response.json({
      received: true,
      duplicate: true
    });
  }

  try {
    await handleEvent(event);
  } catch {
    return new Response("Handler failed", {
      status: 500
    });
  }

  await admin.from("stripe_events").upsert(
    {
      id: event.id,
      type: event.type
    },
    {
      onConflict: "id",
      ignoreDuplicates: true
    }
  );

  return Response.json({
    received: true
  });
}
