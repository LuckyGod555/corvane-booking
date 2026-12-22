"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

const markSchema = z.object({
  bookingId: z.uuid(),
  status: z.enum(["completed", "no_show"])
});

export type MarkResult = {
  error?: string;
};

export const markBooking = async (input: z.infer<typeof markSchema>): Promise<MarkResult> => {
  await requireAdmin("/admin");

  const parsed = markSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error: "Invalid request."
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_booking", {
    p_booking_id: parsed.data.bookingId,
    p_status: parsed.data.status
  });

  if (error) {
    return {
      error: "Only confirmed visits that have already started can be marked."
    };
  }

  refresh();

  return {};
};
