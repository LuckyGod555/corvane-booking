import type { Metadata } from "next";
import { Suspense } from "react";
import Skeleton from "@/components/ui/skeleton";
import BookingPage from "@/features/booking/booking-page";

export const metadata: Metadata = {
  title: "Book an appointment"
};

export default function BookPage({ searchParams }: PageProps<"/book">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Book an appointment
      </h1>
      <p className="mt-2 text-muted">
        Only free times are shown. All times are New York time (ET).
      </p>
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-[32rem] w-full rounded-2xl" />}>
          <BookingPage searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
