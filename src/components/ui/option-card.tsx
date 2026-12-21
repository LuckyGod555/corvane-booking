import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface Props {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  title: string;
  description?: string;
  meta?: ReactNode;
  media?: ReactNode;
  disabled?: boolean;
}

export default function OptionCard({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  meta,
  media,
  disabled
}: Props) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-4 rounded-xl border bg-surface p-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
        checked ? "border-accent bg-accent-soft/40" : "border-border hover:border-border-strong",
        disabled && "cursor-not-allowed opacity-50"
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
      {media}
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-fg">{title}</span>
        {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
      </span>
      {meta && <span className="shrink-0 text-right text-sm">{meta}</span>}
      <span
        aria-hidden
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          checked ? "border-accent" : "border-border-strong"
        )}
      >
        {checked && <span className="size-2.5 rounded-full bg-accent" />}
      </span>
    </label>
  );
}
