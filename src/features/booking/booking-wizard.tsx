"use client";

import { Users } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Avatar from "@/components/ui/avatar";
import Calendar from "@/components/ui/calendar";
import ChoiceChip from "@/components/ui/choice-chip";
import OptionCard from "@/components/ui/option-card";
import Skeleton from "@/components/ui/skeleton";
import Stepper from "@/components/ui/stepper";
import type { Catalog } from "@/features/catalog/types";
import { formatDuration, formatPrice, formatShopTime } from "@/lib/format";
import { startBooking } from "./actions";
import BookingSummary from "./booking-summary";
import { weekdayOf } from "./dates";
import { useSlots } from "./use-slots";

type Initial = {
  service?: string;
  barber?: string;
  date?: string;
  time?: string;
};

interface Props {
  catalog: Catalog;
  minDate: string;
  maxDate: string;
  initial: Initial;
}

const anyBarber = "any";

const steps = ["Service", "Barber", "Time", "Confirm"];

const sectionTitle = "mb-4 font-display text-xl font-semibold";

const toSelection = (initial: Initial, catalog: Catalog, minDate: string, maxDate: string) => ({
  serviceId: catalog.services.find((service) => service.slug === initial.service)?.id,
  barberChoice: catalog.barbers.find((barber) => barber.slug === initial.barber)?.id ?? anyBarber,
  date:
    initial.date && initial.date >= minDate && initial.date <= maxDate ? initial.date : undefined,
  startsAt: initial.time
});

export default function BookingWizard({ catalog, minDate, maxDate, initial }: Props) {
  const { services, barbers } = catalog;
  const searchParams = useSearchParams();
  const [selection] = useState(() => toSelection(initial, catalog, minDate, maxDate));
  const [serviceId, setServiceId] = useState(selection.serviceId);
  const [barberChoice, setBarberChoice] = useState(selection.barberChoice);
  const [date, setDate] = useState(selection.date);
  const [startsAt, setStartsAt] = useState(selection.startsAt);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState<string>();
  const writtenQuery = useRef(searchParams.toString());
  const [pending, startTransition] = useTransition();

  const service = services.find((item) => item.id === serviceId);
  const eligibleBarbers = useMemo(
    () => barbers.filter((barber) => serviceId && barber.serviceIds.includes(serviceId)),
    [barbers, serviceId]
  );
  const selectedBarber = eligibleBarbers.find((barber) => barber.id === barberChoice);
  const workingDays = useMemo(
    () =>
      new Set(
        (selectedBarber ? [selectedBarber] : eligibleBarbers).flatMap((barber) => barber.weekdays)
      ),
    [selectedBarber, eligibleBarbers]
  );
  const {
    slots,
    loading,
    error: slotsError
  } = useSlots(serviceId, selectedBarber?.id, date, reload);
  const times = useMemo(() => [...new Set(slots.map((slot) => slot.startsAt))].sort(), [slots]);
  const slotChosen = Boolean(startsAt && times.includes(startsAt));
  const current = !service ? 0 : !date || !slotChosen ? 2 : 3;

  useEffect(() => {
    const params = new URLSearchParams();

    if (service) {
      params.set("service", service.slug);
    }

    if (selectedBarber) {
      params.set("barber", selectedBarber.slug);
    }

    if (date) {
      params.set("date", date);
    }

    if (startsAt) {
      params.set("time", startsAt);
    }

    const query = params.toString();

    writtenQuery.current = query;
    window.history.replaceState(null, "", query ? `/book?${query}` : "/book");
  }, [service, selectedBarber, date, startsAt]);

  useEffect(() => {
    const query = searchParams.toString();

    if (query === writtenQuery.current) {
      return;
    }

    writtenQuery.current = query;

    const next = toSelection(
      {
        service: searchParams.get("service") ?? undefined,
        barber: searchParams.get("barber") ?? undefined,
        date: searchParams.get("date") ?? undefined,
        time: searchParams.get("time") ?? undefined
      },
      catalog,
      minDate,
      maxDate
    );

    setServiceId(next.serviceId);
    setBarberChoice(next.barberChoice);
    setDate(next.date);
    setStartsAt(next.startsAt);
    setError(undefined);
  }, [searchParams, catalog, minDate, maxDate]);

  const isDateDisabled = (value: string) => !workingDays.has(weekdayOf(value));

  const handleServiceChange = (value: string) => {
    setServiceId(value);
    setStartsAt(undefined);
    setError(undefined);

    if (
      barberChoice !== anyBarber &&
      !barbers.find((barber) => barber.id === barberChoice)?.serviceIds.includes(value)
    ) {
      setBarberChoice(anyBarber);
    }
  };

  const handleBarberChange = (value: string) => {
    setBarberChoice(value);
    setStartsAt(undefined);
    setError(undefined);
  };

  const handleDateChange = (value: string) => {
    setDate(value);
    setStartsAt(undefined);
    setError(undefined);
  };

  const handleTimeChange = (value: string) => {
    setStartsAt(value);
    setError(undefined);
  };

  const handleSubmit = () => {
    if (!service || !startsAt) {
      return;
    }

    setError(undefined);
    startTransition(async () => {
      const result = await startBooking({
        serviceId: service.id,
        barberId: selectedBarber?.id ?? null,
        startsAt,
        returnTo: `${window.location.pathname}${window.location.search}`
      });

      if (result?.error) {
        setError(result.error);

        if (result.reloadSlots) {
          setStartsAt(undefined);
          setReload((value) => value + 1);
        }
      }
    });
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-10">
        <Stepper steps={steps} current={current} />
        <section aria-labelledby="step-service">
          <h2 id="step-service" className={sectionTitle}>
            1. Choose a service
          </h2>
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Service</legend>
            {services.map((item) => (
              <OptionCard
                key={item.id}
                name="service"
                value={item.id}
                checked={item.id === serviceId}
                onChange={handleServiceChange}
                title={item.name}
                description={formatDuration(item.durationMin)}
                meta={<span className="font-semibold">{formatPrice(item.priceCents)}</span>}
              />
            ))}
          </fieldset>
        </section>
        {service && (
          <section aria-labelledby="step-barber">
            <h2 id="step-barber" className={sectionTitle}>
              2. Choose a barber
            </h2>
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Barber</legend>
              <OptionCard
                name="barber"
                value={anyBarber}
                checked={!selectedBarber}
                onChange={handleBarberChange}
                title="Any barber"
                description="First available"
                media={
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-surface-muted text-muted">
                    <Users aria-hidden className="size-4" />
                  </span>
                }
              />
              {eligibleBarbers.map((barber) => (
                <OptionCard
                  key={barber.id}
                  name="barber"
                  value={barber.id}
                  checked={barber.id === selectedBarber?.id}
                  onChange={handleBarberChange}
                  title={barber.name}
                  description={barber.title}
                  media={<Avatar name={barber.name} />}
                />
              ))}
            </fieldset>
          </section>
        )}
        {service && (
          <section aria-labelledby="step-time">
            <h2 id="step-time" className={sectionTitle}>
              3. Pick a date and time
            </h2>
            <div className="grid gap-8 md:grid-cols-[auto_1fr]">
              <Calendar
                value={date}
                onChange={handleDateChange}
                minDate={minDate}
                maxDate={maxDate}
                isDateDisabled={isDateDisabled}
              />
              <div aria-live="polite">
                {!date && <p className="text-sm text-muted">Choose a day to see free times.</p>}
                {date && loading && (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {Array.from(
                      {
                        length: 8
                      },
                      (_, index) => index
                    ).map((index) => (
                      <Skeleton key={index} className="h-10" />
                    ))}
                  </div>
                )}
                {date && !loading && slotsError && (
                  <p className="text-sm text-danger">Could not load free times. Try again.</p>
                )}
                {date && !loading && !slotsError && !times.length && (
                  <p className="text-sm text-muted">No free times on this day. Try another date.</p>
                )}
                {date && !loading && times.length > 0 && (
                  <fieldset className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    <legend className="mb-3 text-sm text-muted">Times in New York (ET)</legend>
                    {times.map((time) => (
                      <ChoiceChip
                        key={time}
                        name="time"
                        value={time}
                        checked={time === startsAt}
                        onChange={handleTimeChange}
                      >
                        {formatShopTime(time)}
                      </ChoiceChip>
                    ))}
                  </fieldset>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
      <BookingSummary
        service={service}
        barberName={selectedBarber?.name ?? "Any barber"}
        startsAt={slotChosen ? startsAt : undefined}
        error={error}
        pending={pending}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
