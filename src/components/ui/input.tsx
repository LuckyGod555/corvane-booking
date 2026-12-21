import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const controlStyles = (invalid?: boolean) =>
  cn(
    "w-full rounded-lg border bg-surface px-3 text-sm text-fg shadow-card transition-colors outline-none placeholder:text-muted focus:border-ring focus:ring-2 focus:ring-ring/25 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
    invalid ? "border-danger focus:border-danger focus:ring-danger/25" : "border-border-strong"
  );

export default function Input({ invalid, className, ...props }: Props) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(controlStyles(invalid), "h-10", className)}
      {...props}
    />
  );
}
