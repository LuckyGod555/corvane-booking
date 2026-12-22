"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Badge from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";

export default function RealtimeRefresh() {
  const router = useRouter();
  const [live, setLive] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let channel: RealtimeChannel | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const subscribe = async () => {
      const { data } = await supabase.auth.getSession();

      if (cancelled || !data.session) {
        return;
      }

      await supabase.realtime.setAuth(data.session.access_token);

      if (cancelled) {
        return;
      }

      channel = supabase
        .channel("admin-bookings")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "bookings"
          },
          () => {
            clearTimeout(timer);
            timer = setTimeout(() => router.refresh(), 400);
          }
        )
        .subscribe((status) => setLive(status === "SUBSCRIBED"));
    };

    subscribe();

    return () => {
      cancelled = true;
      clearTimeout(timer);

      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [router]);

  return (
    <Badge tone={live ? "success" : "neutral"} dot>
      {live ? "Live" : "Connecting…"}
    </Badge>
  );
}
