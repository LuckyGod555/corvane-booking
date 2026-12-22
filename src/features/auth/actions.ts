"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { type DemoRole, demoAccounts } from "./demo-accounts";
import { safeNext } from "./safe-next";
import { type AuthFormState, signInSchema, signUpSchema } from "./schemas";

const fieldErrors = (error: z.ZodError) => {
  const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;

  return Object.fromEntries(
    Object.entries(flat).map(([key, messages]) => [key, messages?.[0]])
  ) as AuthFormState["fieldErrors"];
};

export const signIn = async (_state: AuthFormState, formData: FormData): Promise<AuthFormState> => {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });
  const values = {
    email: String(formData.get("email") ?? "")
  };

  if (!parsed.success) {
    return {
      fieldErrors: fieldErrors(parsed.error),
      values
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      error:
        error.code === "invalid_credentials"
          ? "Wrong email or password."
          : "Could not sign in. Please try again.",
      values
    };
  }

  redirect(safeNext(formData.get("next")));
};

export const signUp = async (_state: AuthFormState, formData: FormData): Promise<AuthFormState> => {
  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password")
  });
  const values = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? "")
  };

  if (!parsed.success) {
    return {
      fieldErrors: fieldErrors(parsed.error),
      values
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName
      }
    }
  });

  if (error || !data.session) {
    return {
      error:
        error?.code === "user_already_exists"
          ? "An account with this email already exists. Sign in instead."
          : "Could not create the account. Please try again.",
      values
    };
  }

  redirect(safeNext(formData.get("next")));
};

export const signInAsDemo = async (formData: FormData) => {
  const role = formData.get("role") === "admin" ? "admin" : "customer";
  const account = demoAccounts[role as DemoRole];
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: account.email,
    password: account.password
  });

  if (error) {
    redirect("/login?error=demo");
  }

  const next = formData.get("next");

  redirect(role === "admin" && !next ? "/admin" : safeNext(next));
};

export const signOut = async () => {
  const supabase = await createClient();

  await supabase.auth.signOut();
  redirect("/");
};
