import type { DisplayStatus } from "@/features/booking/status";

export type ScheduleBarber = {
  id: string;
  name: string;
  shift: {
    start: number;
    end: number;
  } | null;
};

export type ScheduleBooking = {
  id: string;
  barberId: string;
  startMinute: number;
  endMinute: number;
  startsAt: string;
  endsAt: string;
  status: DisplayStatus;
  serviceName: string;
  customerName: string;
  priceCents: number;
};

export type ScheduleStats = {
  bookings: number;
  revenueCents: number;
  noShows: number;
  utilization: number;
};
