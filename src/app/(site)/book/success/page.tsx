import type { Metadata } from "next";
import { Suspense } from "react";
import Skeleton from "@/components/ui/skeleton";
import PaymentResult from "@/features/payments/payment-result";

export const metadata: Metadata = {
  title: "Booking confirmed"
};

export default function BookingSuccessPage({ searchParams }: PageProps<"/book/success">) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <Suspense fallback={<Skeleton className="mx-auto h-80 max-w-lg rounded-2xl" />}>
        <PaymentResult searchParams={searchParams as Promise<{ session_id?: string }>} />
      </Suspense>
    </div>
  );
}
