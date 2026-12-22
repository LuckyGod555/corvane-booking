import Alert from "@/components/ui/alert";
import Card from "@/components/ui/card";
import Tabs from "@/components/ui/tabs";
import DemoSignIn from "./demo-sign-in";
import { safeNext } from "./safe-next";
import SignInForm from "./sign-in-form";
import SignUpForm from "./sign-up-form";

interface Props {
  searchParams: Promise<{
    mode?: string;
    next?: string;
    error?: string;
  }>;
}

export default async function AuthPanel({ searchParams }: Props) {
  const params = await searchParams;
  const next = params.next ? safeNext(params.next) : "";
  const signUp = params.mode === "signup";
  const query = (mode?: string) =>
    `/login?${new URLSearchParams({
      ...(mode ? { mode } : {}),
      ...(params.next ? { next } : {})
    }).toString()}`;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <Card>
        <Tabs
          label="Sign in or create an account"
          active={query(signUp ? "signup" : undefined)}
          items={[
            {
              href: query(),
              label: "Sign in"
            },
            {
              href: query("signup"),
              label: "Create account"
            }
          ]}
        />
        <div className="mt-6">
          {params.error === "demo" && (
            <Alert tone="danger" title="Demo sign-in failed" className="mb-4">
              Please try again in a moment.
            </Alert>
          )}
          {signUp ? <SignUpForm next={next} /> : <SignInForm next={next} />}
        </div>
      </Card>
      <DemoSignIn next={next} />
    </div>
  );
}
