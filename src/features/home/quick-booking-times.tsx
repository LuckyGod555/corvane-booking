import { connection } from "next/server";
import ButtonLink from "@/components/ui/button-link";
import { spreadEvenly, upcomingWorkingDates } from "@/features/booking/dates";
import type { CatalogBarber, CatalogService } from "@/features/catalog/types";
import { createPublicClient } from "@/lib/supabase/public";
import QuickBookingPicker from "./quick-booking-picker";

interface Props {
  service: CatalogService;
  barber: CatalogBarber;
}

const maxDaysChecked = 5;

const maxTimesShown = 6;

const findNearestDay = async (service: CatalogService, barber: CatalogBarber) => {
  const supabase = createPublicClient();
  const dates = upcomingWorkingDates(new Date(), barber.weekdays).slice(0, maxDaysChecked);

  for (const date of dates) {
    const { data, error } = await supabase.rpc("get_available_slots", {
      p_service_id: service.id,
      p_date: date,
      p_barber_id: barber.id
    });

    if (error) {
      console.error("Failed to load the nearest free times", error.message);

      return null;
    }

    if (data.length) {
      return {
        date,
        times: data.map((row) => new Date(row.starts_at).toISOString())
      };
    }
  }

  return null;
};

export default async function QuickBookingTimes({ service, barber }: Props) {
  await connection();

  const day = await findNearestDay(service, barber);
  const params = new URLSearchParams({
    service: service.slug,
    barber: barber.slug
  });

  if (!day) {
    return (
      <div>
        <p className="mb-5 text-sm text-muted">Open the calendar to see free times.</p>
        <ButtonLink href={`/book?${params}`} variant="accent" size="lg" fullWidth>
          Choose a time
        </ButtonLink>
      </div>
    );
  }

  params.set("date", day.date);

  return (
    <QuickBookingPicker
      times={spreadEvenly(day.times, maxTimesShown)}
      bookingHref={`/book?${params}`}
    />
  );
}
