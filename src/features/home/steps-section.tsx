import { CalendarClock, CreditCard, MailCheck } from "lucide-react";
import SectionHeading from "./section-heading";

const steps = [
  {
    icon: CalendarClock,
    title: "Pick a slot",
    text: "Choose a service, a barber and a time. You only see slots that are actually free."
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Checkout is handled by Stripe. Your slot is held for 30 minutes while you pay."
  },
  {
    icon: MailCheck,
    title: "You're booked",
    text: "Get a confirmation email and manage or cancel the visit from your account."
  }
];

export default function StepsSection() {
  return (
    <section className="border-t border-border bg-surface-muted/50">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <SectionHeading eyebrow="How it works" title="Booked in three steps" />
        <ol className="grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              <span className="mb-4 inline-flex size-12 items-center justify-center rounded-xl bg-surface text-accent shadow-card">
                <step.icon aria-hidden className="size-5" />
              </span>
              <h3 className="font-display text-lg font-semibold">
                <span className="text-muted">{index + 1}. </span>
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
