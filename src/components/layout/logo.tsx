import { Scissors } from "lucide-react";
import Link from "next/link";
import { site } from "@/lib/site";

export default function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-fg">
        <Scissors aria-hidden className="size-4 -rotate-45" />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">
        {site.shortName}
        <span className="hidden text-accent min-[420px]:inline"> Barber Co.</span>
      </span>
    </Link>
  );
}
