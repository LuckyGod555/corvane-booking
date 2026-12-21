import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface Props extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export default function Card({ padded = true, className, ...props }: Props) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface shadow-card",
        padded && "p-5 sm:p-6",
        className
      )}
      {...props}
    />
  );
}
