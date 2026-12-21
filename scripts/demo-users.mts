import { createClient } from "@supabase/supabase-js";
import { demoAccounts } from "../src/features/auth/demo-accounts.ts";
import type { Database } from "../src/lib/supabase/database.types";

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

const { data: list, error: listError } = await supabase.auth.admin.listUsers({
  perPage: 1000
});

if (listError) {
  throw listError;
}

for (const account of Object.values(demoAccounts)) {
  const existing = list.users.find((user) => user.email === account.email);
  const attributes = {
    email: account.email,
    password: account.password,
    email_confirm: true,
    user_metadata: {
      full_name: account.fullName
    }
  };
  const result = existing
    ? await supabase.auth.admin.updateUserById(existing.id, attributes)
    : await supabase.auth.admin.createUser(attributes);

  if (result.error || !result.data.user) {
    throw result.error ?? new Error(`Failed to save ${account.email}`);
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: account.fullName,
      role: account.role
    })
    .eq("id", result.data.user.id);

  if (error) {
    throw error;
  }

  console.log(`${existing ? "Updated" : "Created"} ${account.role}: ${account.email}`);
}
