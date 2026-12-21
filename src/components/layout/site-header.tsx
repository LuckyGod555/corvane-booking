import Link from "next/link";
import { Suspense } from "react";
import ButtonLink from "@/components/ui/button-link";
import Skeleton from "@/components/ui/skeleton";
import ThemeToggle from "@/components/ui/theme-toggle";
import MobileUserLinks from "@/features/auth/mobile-user-links";
import UserNav from "@/features/auth/user-nav";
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
          <Suspense fallback={<Skeleton className="hidden size-9 rounded-full md:block" />}>
            <UserNav />
          </Suspense>
          <ButtonLink href="/book" variant="accent">
            Book now
          </ButtonLink>
          <MobileMenu>
            <Suspense fallback={<Skeleton className="h-10 w-full" />}>
              <MobileUserLinks />
            </Suspense>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
