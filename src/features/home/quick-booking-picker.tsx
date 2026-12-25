"use client";

import Link from "next/link";
import { useState } from "react";
import ButtonLink from "@/components/ui/button-link";
import ChoiceChip from "@/components/ui/choice-chip";
import { formatShopDate, formatShopTime } from "@/lib/format";

interface Props {
  times: string[];
  bookingHref: string;
}

export default function QuickBookingPicker({ times, bookingHref }: Props) {
  const [chosen, setChosen] = useState<string>();

  const selected = chosen && times.includes(chosen) ? chosen : times[0];

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3 text-sm">
        <p id="quick-booking-day" className="font-medium">
          {formatShopDate(times[0])}, free times (ET)
        </p>
        <Link
          href={bookingHref}
          className="font-medium text-accent-soft-fg hover:underline dark:text-accent"
        >
          See all
        </Link>
      </div>
      <fieldset aria-labelledby="quick-booking-day" className="grid grid-cols-3 gap-2">
        {times.map((time) => (
          <ChoiceChip
            key={time}
            name="quick-booking-time"
            value={time}
            checked={time === selected}
            onChange={setChosen}
          >
            {formatShopTime(time)}
          </ChoiceChip>
        ))}
      </fieldset>
      <ButtonLink
        href={`${bookingHref}&time=${encodeURIComponent(selected)}`}
        variant="accent"
        size="lg"
        fullWidth
        className="mt-5"
      >
        Book {formatShopTime(selected)}
      </ButtonLink>
    </div>
  );
}
