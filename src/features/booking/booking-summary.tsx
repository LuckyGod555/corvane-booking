import { CalendarClock, Scissors, User } from "lucide-react";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import type { CatalogService } from "@/features/catalog/types";
import { formatDuration, formatPrice, formatShopDate, formatShopTime } from "@/lib/format";

interface Props {
  service?: CatalogService;
  barberName: string;
  startsAt?: string;
  error?: string;
  pending: boolean;
  onSubmit: () => void;
}

export default function BookingSummary({
  service,
  barberName,
  startsAt,
  error,
  pending,
  onSubmit
}: Props) {
  return (
    <Card className="space-y-5 lg:sticky lg:top-24">
      <h2 className="font-display text-xl font-semibold">Your booking</h2>
      <dl className="space-y-3 text-sm">
        <div className="flex gap-3">
          <Scissors aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
          <dt className="sr-only">Service</dt>
          <dd>
            {service ? (
              <>
                <span className="font-medium">{service.name}</span>
                <span className="text-muted"> · {formatDuration(service.durationMin)}</span>
              </>
            ) : (
              <span className="text-muted">Choose a service</span>
            )}
          </dd>
        </div>
        <div className="flex gap-3">
          <User aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
          <dt className="sr-only">Barber</dt>
          <dd>{barberName}</dd>
        </div>
        <div className="flex gap-3">
          <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
          <dt className="sr-only">Time</dt>
          <dd>
            {startsAt ? (
              `${formatShopDate(startsAt)}, ${formatShopTime(startsAt)} ET`
            ) : (
              <span className="text-muted">Choose a date and time</span>
            )}
          </dd>
        </div>
      </dl>
      <div className="flex items-baseline justify-between border-t border-border pt-4">
        <span className="text-sm text-muted">Total</span>
        <span className="font-display text-2xl font-semibold">
          {service ? formatPrice(service.priceCents) : "—"}
        </span>
      </div>
      {error && <Alert tone="danger" title={error} />}
      <Button
        variant="accent"
        size="lg"
        fullWidth
        disabled={!service || !startsAt}
        loading={pending}
        onClick={onSubmit}
      >
        Continue to payment
      </Button>
      <p className="text-xs text-muted">
        Your slot is held for 30 minutes while you pay. Free cancellation up to 24 hours before the
        visit.
      </p>
    </Card>
  );
}
