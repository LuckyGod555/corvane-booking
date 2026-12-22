import type { Metadata } from "next";
import { Suspense } from "react";
import Skeleton from "@/components/ui/skeleton";
import DaySchedule from "@/features/admin/day-schedule";

export const metadata: Metadata = {
  title: "Admin"
};

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Schedule</h1>
      <p className="mt-2 text-muted">
        All barbers, one day at a time. Times are New York time (ET). Visible to admins only.
      </p>
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-[40rem] w-full rounded-2xl" />}>
          <DaySchedule searchParams={searchParams as Promise<{ date?: string }>} />
        </Suspense>
      </div>
    </div>
  );
}
