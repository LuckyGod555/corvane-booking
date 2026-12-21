import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { controlStyles } from "./input";

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export default function Textarea({ invalid, className, rows = 3, ...props }: Props) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(controlStyles(invalid), "resize-y py-2", className)}
      {...props}
    />
  );
}
