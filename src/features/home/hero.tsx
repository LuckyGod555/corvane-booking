import { CalendarCheck, CreditCard, Star } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import ButtonLink from "@/components/ui/button-link";
import Card from "@/components/ui/card";

const previewSlots = ["10:00", "10:45", "11:30", "13:15", "14:00", "15:30"];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--accent-soft),transparent_60%)]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Badge tone="accent" className="mb-5">
            Brooklyn · Since 2014
          </Badge>
          <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Sharp cuts, booked in under a minute.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted text-pretty">
            Pick a service, choose your barber and grab a free slot. Pay online and get an instant
            confirmation — no calls, no waiting.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/book" variant="primary" size="lg">
              Book an appointment
            </ButtonLink>
            <ButtonLink href="/#services" variant="secondary" size="lg">
              View services
            </ButtonLink>
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4 text-sm">
            <div className="flex items-center gap-2">
              <Star aria-hidden className="size-4 fill-accent text-accent" />
              <dt className="sr-only">Rating</dt>
              <dd>
                <span className="font-semibold">4.9</span>
                <span className="text-muted"> · 1,200+ reviews</span>
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <CalendarCheck aria-hidden className="size-4 text-accent" />
              <dt className="sr-only">Booking</dt>
              <dd className="text-muted">Real-time availability</dd>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard aria-hidden className="size-4 text-accent" />
              <dt className="sr-only">Payment</dt>
              <dd className="text-muted">Secure payment by Stripe</dd>
            </div>
          </dl>
        </div>
        <Card aria-hidden className="relative mx-auto w-full max-w-md shadow-pop lg:ml-auto">
          <div className="flex items-center gap-3">
            <Avatar name="Marcus Hale" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">Skin Fade</p>
              <p className="text-sm text-muted">with Marcus Hale · 60 min</p>
            </div>
            <p className="font-display text-xl font-semibold">$50</p>
          </div>
          <div className="my-5 h-px bg-border" />
          <p className="mb-3 text-sm font-medium">Thursday, available times</p>
          <div className="grid grid-cols-3 gap-2">
            {previewSlots.map((slot) => (
              <span
                key={slot}
                className={
                  slot === "13:15"
                    ? "flex h-10 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-fg tabular-nums"
                    : "flex h-10 items-center justify-center rounded-lg border border-border-strong text-sm font-medium tabular-nums"
                }
              >
                {slot}
              </span>
            ))}
          </div>
          <div className="mt-5 flex h-11 items-center justify-center rounded-lg bg-accent text-sm font-medium text-accent-fg">
            Pay $50 and confirm
          </div>
        </Card>
      </div>
    </section>
  );
}
