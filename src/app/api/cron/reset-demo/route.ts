import { resetDemo } from "@/features/demo/reset";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", {
      status: 401
    });
  }

  const result = await resetDemo(createAdminClient());

  return Response.json(result);
}
