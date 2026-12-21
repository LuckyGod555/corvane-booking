const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

export const formatPrice = (cents: number) => currency.format(cents / 100);

export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (!hours) {
    return `${rest} min`;
  }

  return rest ? `${hours} h ${rest} min` : `${hours} h`;
};

const shopTimeZone = "America/New_York";

const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: shopTimeZone,
  weekday: "short",
  month: "short",
  day: "numeric"
});

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: shopTimeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23"
});

export const formatShopDate = (iso: string) => dateTimeFormat.format(new Date(iso));

export const formatShopTime = (iso: string) => timeFormat.format(new Date(iso));
