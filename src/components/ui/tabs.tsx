import Link from "next/link";
import { cn } from "@/lib/cn";

type TabItem = {
  href: string;
  label: string;
  count?: number;
};

interface Props {
  items: TabItem[];
  active: string;
  label: string;
}

export default function Tabs({ items, active, label }: Props) {
  return (
    <nav aria-label={label} className="inline-flex rounded-xl bg-surface-muted p-1">
      {items.map((item) => {
        const current = item.href === active;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              current ? "bg-surface text-fg shadow-card" : "text-muted hover:text-fg"
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="rounded-full bg-background px-1.5 text-xs tabular-nums">
                {item.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
