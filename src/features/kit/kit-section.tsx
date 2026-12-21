import type { ReactNode } from "react";

interface Props {
  title: string;
  children: ReactNode;
}

export default function KitSection({ title, children }: Props) {
  return (
    <section className="space-y-4 border-t border-border py-8">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
