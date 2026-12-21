import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

interface Props {
  className?: string;
  label?: string;
}

export default function Spinner({ className, label = "Loading" }: Props) {
  return (
    <LoaderCircle
      role="status"
      aria-label={label}
      className={cn("size-4 animate-spin", className)}
    />
  );
}
