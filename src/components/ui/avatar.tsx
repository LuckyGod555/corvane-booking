import { cn } from "@/lib/cn";

type AvatarSize = "sm" | "md" | "lg";

interface Props {
  name: string;
  size?: AvatarSize;
  className?: string;
}

const sizes: Record<AvatarSize, string> = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-16 text-lg"
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

export default function Avatar({ name, size = "md", className }: Props) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-display font-semibold text-accent-soft-fg",
        sizes[size],
        className
      )}
    >
      {initials(name)}
    </span>
  );
}
