import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface Props {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  disabled?: boolean;
  children: ReactNode;
}

export default function ChoiceChip({ name, value, checked, onChange, disabled, children }: Props) {
  return (
    <label
      className={cn(
        "inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-medium tabular-nums transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
        checked
          ? "border-primary bg-primary text-primary-fg"
          : "border-border-strong bg-surface text-fg hover:border-fg/40",
        disabled && "cursor-not-allowed border-border bg-surface-muted text-muted line-through"
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      {children}
    </label>
  );
}
