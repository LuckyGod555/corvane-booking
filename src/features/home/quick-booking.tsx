import { Suspense } from "react";
import Avatar from "@/components/ui/avatar";
import Card from "@/components/ui/card";
import Skeleton from "@/components/ui/skeleton";
import type { Catalog } from "@/features/catalog/types";
import { formatDuration, formatPrice } from "@/lib/format";
import QuickBookingTimes from "./quick-booking-times";

interface Props {
  catalog: Catalog;
}

const featuredServiceSlug = "skin-fade";

export default function QuickBooking({ catalog }: Props) {
  const { services, barbers } = catalog;
  const service = services.find((item) => item.slug === featuredServiceSlug) ?? services[0];
  const barber = barbers.find((item) => service && item.serviceIds.includes(service.id));

  if (!service || !barber) {
    return null;
  }

  return (
    <Card className="relative mx-auto w-full max-w-md shadow-pop lg:ml-auto">
      <div className="flex items-center gap-3">
        <Avatar name={barber.name} />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{service.name}</p>
          <p className="text-sm text-muted">
            with {barber.name} · {formatDuration(service.durationMin)}
          </p>
        </div>
        <p className="font-display text-xl font-semibold">{formatPrice(service.priceCents)}</p>
      </div>
      <div className="my-5 h-px bg-border" />
      <Suspense
        fallback={
          <div>
            <Skeleton className="mb-3 h-5 w-48" />
            <Skeleton className="h-22" />
            <Skeleton className="mt-5 h-12" />
          </div>
        }
      >
        <QuickBookingTimes service={service} barber={barber} />
      </Suspense>
    </Card>
  );
}
