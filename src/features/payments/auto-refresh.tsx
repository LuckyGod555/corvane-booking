"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface Props {
  intervalMs?: number;
}

export default function AutoRefresh({ intervalMs = 3000 }: Props) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), intervalMs);

    return () => clearInterval(timer);
  }, [router, intervalMs]);

  return null;
}
