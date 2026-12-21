import type { Metadata } from "next";
import { Suspense } from "react";
import Skeleton from "@/components/ui/skeleton";
import UpcomingBookings from "@/features/admin/upcoming-bookings";

export const metadata: Metadata = {
  title: "Admin"
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Upcoming bookings
      </h1>
      <p className="mt-2 text-muted">All customers, all barbers. Visible to admins only.</p>
      <Suspense fallback={<Skeleton className="mt-8 h-64 w-full rounded-2xl" />}>
        <UpcomingBookings />
      </Suspense>
    </div>
  );
}
