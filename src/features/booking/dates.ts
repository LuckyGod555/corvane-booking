import { TZDate } from "@date-fns/tz";
import { addDays, format } from "date-fns";
import { site } from "@/lib/site";

export const bookingHorizonDays = 30;

export const shopDateRange = (now: Date) => {
  const today = new TZDate(now, site.timeZone);

  return {
    minDate: format(today, "yyyy-MM-dd"),
    maxDate: format(addDays(today, bookingHorizonDays), "yyyy-MM-dd")
  };
};

export const weekdayOf = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();
