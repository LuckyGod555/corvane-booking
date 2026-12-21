import Avatar from "@/components/ui/avatar";
import type { CatalogBarber } from "@/features/catalog/placeholder";
import SectionHeading from "./section-heading";

interface Props {
  barbers: CatalogBarber[];
}

export default function BarbersSection({ barbers }: Props) {
  return (
    <section id="barbers" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <SectionHeading
          eyebrow="The team"
          title="Meet your barbers"
          description="Choose a favourite or let us match you with whoever is free first."
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {barbers.map((barber) => (
            <li key={barber.id} className="text-center sm:text-left">
              <Avatar name={barber.name} size="lg" className="mx-auto sm:mx-0" />
              <h3 className="mt-4 font-display text-lg font-semibold">{barber.name}</h3>
              <p className="text-sm font-medium text-accent-soft-fg dark:text-accent">
                {barber.title}
              </p>
              <p className="mt-2 text-sm text-muted">{barber.bio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
