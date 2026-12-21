"use client";

import { useActionState } from "react";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import Field from "@/components/ui/field";
import Input from "@/components/ui/input";
import { signIn } from "./actions";
import type { AuthFormState } from "./schemas";

interface Props {
  next: string;
}

const initialState: AuthFormState = {};

export default function SignInForm({ next }: Props) {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.error && <Alert tone="danger" title={state.error} />}
      <Field label="Email" htmlFor="sign-in-email" error={state.fieldErrors?.email}>
        <Input
          id="sign-in-email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? "sign-in-email-error" : undefined}
        />
      </Field>
      <Field label="Password" htmlFor="sign-in-password" error={state.fieldErrors?.password}>
        <Input
          id="sign-in-password"
          name="password"
          type="password"
          autoComplete="current-password"
          invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={state.fieldErrors?.password ? "sign-in-password-error" : undefined}
        />
      </Field>
      <Button type="submit" fullWidth loading={pending}>
        Sign in
      </Button>
    </form>
  );
}
