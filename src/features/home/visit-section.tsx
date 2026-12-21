import { Clock, MapPin, Phone } from "lucide-react";
import ButtonLink from "@/components/ui/button-link";
import Card from "@/components/ui/card";
import { site } from "@/lib/site";
import SectionHeading from "./section-heading";

export default function VisitSection() {
  return (
    <section id="visit" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow="Visit us"
            title="A chair is waiting for you"
            description="Walk-ins welcome when a barber is free, but booking guarantees your time."
          />
          <ul className="space-y-4 text-sm">
            <li className="flex gap-3">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
              {site.address}
            </li>
            <li className="flex gap-3">
              <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
              {site.phone}
            </li>
            <li className="flex gap-3">
              <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>Times are shown in New York time (ET).</span>
            </li>
          </ul>
          <ButtonLink href="/book" variant="primary" size="lg" className="mt-8">
            Book your visit
          </ButtonLink>
        </div>
        <Card className="self-start">
          <h3 className="font-display text-lg font-semibold">Opening hours</h3>
          <dl className="mt-4 divide-y divide-border">
            {site.hours.map((row) => (
              <div key={row.days} className="flex justify-between py-3 text-sm">
                <dt className="text-muted">{row.days}</dt>
                <dd className="font-medium tabular-nums">{row.time}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </section>
  );
}
