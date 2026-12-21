import { site } from "@/lib/site";
import Logo from "./logo";

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted">
            Portfolio demo with a fictional brand. Payments run in Stripe test mode — no real money
            is charged.
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-medium">Visit</p>
          <p className="text-muted">{site.address}</p>
          <p className="text-muted">{site.phone}</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-medium">Hours</p>
          <ul className="space-y-1 text-muted">
            {site.hours.map((row) => (
              <li key={row.days} className="flex justify-between gap-4">
                <span>{row.days}</span>
                <span className="tabular-nums">{row.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
