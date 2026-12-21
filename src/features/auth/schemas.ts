import { z } from "zod";

export const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.")
});

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your name.").max(80, "Keep it under 80 characters."),
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(72, "Use at most 72 characters.")
});

export type AuthFormState = {
  error?: string;
  fieldErrors?: Partial<Record<"fullName" | "email" | "password", string>>;
  values?: {
    fullName?: string;
    email?: string;
  };
};
