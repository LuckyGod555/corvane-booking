import { createClient } from "@supabase/supabase-js";
import { resetDemo } from "../src/features/demo/reset.ts";
import type { Database } from "../src/lib/supabase/database.types.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!url || !secretKey) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY");
}

const supabase = createClient<Database>(url, secretKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

console.log(await resetDemo(supabase));
