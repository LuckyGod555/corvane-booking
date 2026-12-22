import { CalendarCheck } from "lucide-react";
import { connection } from "next/server";
import Alert from "@/components/ui/alert";
import ButtonLink from "@/components/ui/button-link";
import Card from "@/components/ui/card";
import { requireUser } from "@/features/auth/session";
import { formatPrice, formatShopDate, formatShopTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import AutoRefresh from "./auto-refresh";
import { fulfillCheckout } from "./checkout";

interface Props {
  searchParams: Promise<{
    session_id?: string;
  }>;
}

export default async function PaymentResult({ searchParams }: Props) {
  const { session_id: sessionId } = await searchParams;
  const user = await requireUser(`/book/success?session_id=${sessionId ?? ""}`);

  await connection();

  if (!sessionId?.startsWith("cs_")) {
    return <Alert tone="danger" title="Payment session not found" />;
  }

  await fulfillCheckout(sessionId).catch(() => "unknown");

  const supabase = await createClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("status, refunded_at, starts_at, ends_at, price_cents, services(name), barbers(name)")
    .eq("stripe_checkout_session_id", sessionId)
    .eq("customer_id", user.id)
    .maybeSingle();

  if (!booking) {
    return <Alert tone="danger" title="Booking not found for this payment" />;
  }

  if (booking.status === "cancelled") {
    return (
      <Alert tone="danger" title="This booking is cancelled">
        {booking.refunded_at
          ? "The payment has been refunded to your card. If you paid after the hold expired, the slot may have been taken by someone else."
          : "The hold expired before the payment was completed."}
      </Alert>
    );
  }

  if (booking.status === "completed" || booking.status === "no_show") {
    return <Alert tone="info" title="This visit has already taken place" />;
  }

  if (booking.status === "pending") {
    return (
      <>
        <AutoRefresh />
        <Alert tone="warning" title="Payment is processing">
          This page updates automatically as soon as Stripe confirms the payment.
        </Alert>
      </>
    );
  }

  return (
    <Card className="mx-auto max-w-lg text-center">
      <span className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
        <CalendarCheck aria-hidden className="size-6" />
      </span>
      <h2 className="font-display text-2xl font-semibold">You're booked!</h2>
      <p className="mt-2 text-muted">
        {booking.services.name} with {booking.barbers.name}
      </p>
      <p className="mt-1 font-medium">
        {formatShopDate(booking.starts_at)}, {formatShopTime(booking.starts_at)}–
        {formatShopTime(booking.ends_at)} ET
      </p>
      <p className="mt-4 text-sm text-muted">
        Paid {formatPrice(booking.price_cents)}. Free cancellation up to 24 hours before the visit.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/account">View my bookings</ButtonLink>
        <ButtonLink href="/book" variant="secondary">
          Book another visit
        </ButtonLink>
      </div>
    </Card>
  );
}
