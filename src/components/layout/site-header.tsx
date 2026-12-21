import Link from "next/link";
import ButtonLink from "@/components/ui/button-link";
import ThemeToggle from "@/components/ui/theme-toggle";
import Logo from "./logo";
import MobileMenu from "./mobile-menu";
import { navLinks } from "./nav-links";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden md:block">
          <ul className="flex gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-fg"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <ButtonLink href="/login" variant="ghost" className="hidden md:inline-flex">
            Sign in
          </ButtonLink>
          <ButtonLink href="/book" variant="accent">
            Book now
          </ButtonLink>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
