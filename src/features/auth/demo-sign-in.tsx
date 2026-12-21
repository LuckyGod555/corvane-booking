"use client";

import { ShieldCheck, User } from "lucide-react";
import { useFormStatus } from "react-dom";
import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import { signInAsDemo } from "./actions";

interface Props {
  next: string;
}

function DemoButton({ account, label }: { account: "customer" | "admin"; label: string }) {
  const { pending, data } = useFormStatus();
  const Icon = account === "admin" ? ShieldCheck : User;

  return (
    <Button
      type="submit"
      name="role"
      value={account}
      variant={account === "admin" ? "secondary" : "accent"}
      fullWidth
      disabled={pending}
      loading={pending && data?.get("role") === account}
    >
      {!(pending && data?.get("role") === account) && <Icon aria-hidden className="size-4" />}
      {label}
    </Button>
  );
}

export default function DemoSignIn({ next }: Props) {
  return (
    <Card className="bg-surface-muted/60">
      <h2 className="font-display text-xl font-semibold">Just looking around?</h2>
      <p className="mt-1 text-sm text-muted">
        Sign in with a demo account in one click. Demo accounts are shared with other visitors.
      </p>
      <form action={signInAsDemo} className="mt-5 space-y-2">
        <input type="hidden" name="next" value={next} />
        <DemoButton account="customer" label="Continue as demo customer" />
        <DemoButton account="admin" label="Continue as demo admin" />
      </form>
      <p className="mt-4 text-xs text-muted">
        Payments use Stripe test mode. Pay with card 4242 4242 4242 4242, any future date and any
        CVC.
      </p>
    </Card>
  );
}
