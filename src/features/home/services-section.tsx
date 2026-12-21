import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import Card from "@/components/ui/card";
import type { CatalogService } from "@/features/catalog/placeholder";
import { formatDuration, formatPrice } from "@/lib/format";
import SectionHeading from "./section-heading";

interface Props {
  services: CatalogService[];
}

export default function ServicesSection({ services }: Props) {
  return (
    <section id="services" className="scroll-mt-20 border-t border-border bg-surface-muted/50">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <SectionHeading
          eyebrow="Services"
          title="Everything you need for a fresh look"
          description="Transparent prices. The time shown is how long your barber is booked for you."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <li key={service.id}>
              <Card className="group relative flex h-full flex-col transition-colors hover:border-border-strong">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-xl font-semibold">{service.name}</h3>
                  <p className="font-display text-xl font-semibold">
                    {formatPrice(service.priceCents)}
                  </p>
                </div>
                <p className="mt-2 flex-1 text-sm text-muted">{service.description}</p>
                <div className="mt-5 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <Clock aria-hidden className="size-4" />
                    {formatDuration(service.durationMin)}
                  </span>
                  <Link
                    href={`/book?service=${service.id}`}
                    className="inline-flex items-center gap-1 font-medium text-accent-soft-fg after:absolute after:inset-0 hover:underline dark:text-accent"
                  >
                    Book
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
