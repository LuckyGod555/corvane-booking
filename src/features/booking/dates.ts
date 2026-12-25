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

export const upcomingWorkingDates = (now: Date, weekdays: number[]) => {
  const today = new TZDate(now, site.timeZone);

  return Array.from(
    {
      length: bookingHorizonDays + 1
    },
    (_, index) => format(addDays(today, index), "yyyy-MM-dd")
  ).filter((date) => weekdays.includes(weekdayOf(date)));
};

export const spreadEvenly = <T>(items: T[], count: number) => {
  if (items.length <= count) {
    return items;
  }

  return Array.from(
    {
      length: count
    },
    (_, index) => items[Math.round((index * (items.length - 1)) / (count - 1))]
  );
};
