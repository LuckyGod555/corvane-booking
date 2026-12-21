import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

interface Props {
  steps: string[];
  current: number;
}

export default function Stepper({ steps, current }: Props) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;

        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3"
          >
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                done && "bg-accent text-accent-fg",
                active && "bg-primary text-primary-fg",
                !done && !active && "border border-border-strong text-muted"
              )}
            >
              {done ? <Check aria-hidden className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                "hidden truncate text-sm sm:block",
                active ? "font-medium text-fg" : "text-muted"
              )}
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={cn("h-px flex-1", done ? "bg-accent" : "bg-border-strong")}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
