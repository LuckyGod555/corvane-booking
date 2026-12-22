"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Slot = {
  barberId: string;
  startsAt: string;
};

type SlotsState = {
  key: string;
  slots: Slot[];
  error: boolean;
};

export const useSlots = (
  serviceId: string | undefined,
  barberId: string | undefined,
  date: string | undefined,
  reload: number
) => {
  const key = serviceId && date ? `${serviceId}|${barberId ?? "any"}|${date}|${reload}` : "";
  const [state, setState] = useState<SlotsState>({
    key: "",
    slots: [],
    error: false
  });

  useEffect(() => {
    if (!key || !serviceId || !date) {
      return;
    }

    let ignore = false;
    const supabase = createClient();

    const load = async () => {
      const { data, error } = await supabase.rpc("get_available_slots", {
        p_service_id: serviceId,
        p_date: date,
        ...(barberId ? { p_barber_id: barberId } : {})
      });

      if (ignore) {
        return;
      }

      setState({
        key,
        error: Boolean(error),
        slots: (data ?? []).map((row) => ({
          barberId: row.barber_id,
          startsAt: new Date(row.starts_at).toISOString()
        }))
      });
    };

    load();

    return () => {
      ignore = true;
    };
  }, [key, serviceId, barberId, date]);

  return {
    loading: Boolean(key) && state.key !== key,
    slots: state.key === key ? state.slots : [],
    error: state.key === key && state.error
  };
};
