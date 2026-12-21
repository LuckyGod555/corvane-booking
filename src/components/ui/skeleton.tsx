import { cn } from "@/lib/cn";

interface Props {
  className?: string;
}

export default function Skeleton({ className }: Props) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-surface-muted", className)} />;
}
