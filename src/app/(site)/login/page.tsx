import type { Metadata } from "next";
import { Suspense } from "react";
import Skeleton from "@/components/ui/skeleton";
import AuthPanel from "@/features/auth/auth-panel";

export const metadata: Metadata = {
  title: "Sign in"
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Welcome back
      </h1>
      <p className="mt-2 text-muted">Sign in to book a visit and manage your appointments.</p>
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
          <AuthPanel searchParams={searchParams as Promise<Record<string, string>>} />
        </Suspense>
      </div>
    </div>
  );
}
