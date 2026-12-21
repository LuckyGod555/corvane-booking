"use client";

import { useActionState } from "react";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import Field from "@/components/ui/field";
import Input from "@/components/ui/input";
import { signUp } from "./actions";
import type { AuthFormState } from "./schemas";

interface Props {
  next: string;
}

const initialState: AuthFormState = {};

export default function SignUpForm({ next }: Props) {
  const [state, formAction, pending] = useActionState(signUp, initialState);

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.error && <Alert tone="danger" title={state.error} />}
      <Field label="Full name" htmlFor="sign-up-name" error={state.fieldErrors?.fullName}>
        <Input
          id="sign-up-name"
          name="fullName"
          autoComplete="name"
          defaultValue={state.values?.fullName}
          invalid={Boolean(state.fieldErrors?.fullName)}
          aria-describedby={state.fieldErrors?.fullName ? "sign-up-name-error" : undefined}
        />
      </Field>
      <Field label="Email" htmlFor="sign-up-email" error={state.fieldErrors?.email}>
        <Input
          id="sign-up-email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? "sign-up-email-error" : undefined}
        />
      </Field>
      <Field
        label="Password"
        htmlFor="sign-up-password"
        error={state.fieldErrors?.password}
        hint="At least 8 characters."
      >
        <Input
          id="sign-up-password"
          name="password"
          type="password"
          autoComplete="new-password"
          invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={state.fieldErrors?.password ? "sign-up-password-error" : undefined}
        />
      </Field>
      <Button type="submit" fullWidth loading={pending}>
        Create account
      </Button>
    </form>
  );
}
