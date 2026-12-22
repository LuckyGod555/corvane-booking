import type { Metadata } from "next";
import { Suspense } from "react";
import Skeleton from "@/components/ui/skeleton";
import AccountBookings from "@/features/account/account-bookings";

export const metadata: Metadata = {
  title: "My bookings"
};

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        My bookings
      </h1>
      <Suspense
        fallback={
          <div className="mt-8 space-y-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
        }
      >
        <AccountBookings
          searchParams={searchParams as Promise<{ tab?: string; payment?: string }>}
        />
      </Suspense>
    </div>
  );
}
