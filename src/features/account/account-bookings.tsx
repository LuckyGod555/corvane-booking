import { CalendarX } from "lucide-react";
import { connection } from "next/server";
import Alert from "@/components/ui/alert";
import ButtonLink from "@/components/ui/button-link";
import EmptyState from "@/components/ui/empty-state";
import Tabs from "@/components/ui/tabs";
import { requireUser } from "@/features/auth/session";
import BookingCard from "./booking-card";
import { getMyBookings } from "./queries";

interface Props {
  searchParams: Promise<{
    tab?: string;
    payment?: string;
  }>;
}

export default async function AccountBookings({ searchParams }: Props) {
  const user = await requireUser("/account");
  const { tab, payment } = await searchParams;

  await connection();

  const now = Date.now();
  const bookings = await getMyBookings(user.id, now);
  const upcoming = bookings
    .filter(
      (booking) =>
        new Date(booking.endsAt).getTime() > now &&
        (booking.status === "confirmed" || booking.status === "pending")
    )
    .reverse();
  const past = bookings.filter((booking) => !upcoming.includes(booking));
  const showPast = tab === "past";
  const list = showPast ? past : upcoming;

  return (
    <>
      <p className="mt-2 text-muted">
        Signed in as <span className="font-medium text-fg">{user.fullName || user.email}</span>
      </p>
      {payment === "cancelled" && (
        <Alert tone="warning" title="Payment not completed" className="mt-6">
          Your slot stays on hold for a few more minutes. Use Pay now to finish or Cancel to release
          it.
        </Alert>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <Tabs
          label="Bookings"
          active={showPast ? "/account?tab=past" : "/account"}
          items={[
            {
              href: "/account",
              label: "Upcoming",
              count: upcoming.length
            },
            {
              href: "/account?tab=past",
              label: "Past & cancelled",
              count: past.length
            }
          ]}
        />
        <ButtonLink href="/book" variant="accent">
          New booking
        </ButtonLink>
      </div>
      <div className="mt-6 space-y-3">
        {list.length ? (
          list.map((booking) => <BookingCard key={booking.id} booking={booking} now={now} />)
        ) : (
          <EmptyState
            icon={CalendarX}
            title={showPast ? "No past visits yet" : "No upcoming visits"}
            description={
              showPast
                ? "Completed and cancelled bookings will show up here."
                : "When you book an appointment it will show up here."
            }
            action={!showPast && <ButtonLink href="/book">Book a visit</ButtonLink>}
          />
        )}
      </div>
    </>
  );
}
