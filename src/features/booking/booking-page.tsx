import { connection } from "next/server";
import { getCatalog } from "@/features/catalog/queries";
import BookingWizard from "./booking-wizard";
import { shopDateRange } from "./dates";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const single = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

export default async function BookingPage({ searchParams }: Props) {
  const params = await searchParams;

  await connection();

  const catalog = await getCatalog();
  const { minDate, maxDate } = shopDateRange(new Date());
  const initial = {
    service: single(params.service),
    barber: single(params.barber),
    date: single(params.date),
    time: single(params.time)
  };

  return <BookingWizard catalog={catalog} minDate={minDate} maxDate={maxDate} initial={initial} />;
}
