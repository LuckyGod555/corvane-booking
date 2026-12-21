"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { navLinks } from "./nav-links";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);

  const handleToggle = () => setOpen((current) => !current);

  const handleClose = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className={buttonStyles({
          variant: "ghost",
          size: "icon"
        })}
      >
        {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
      </button>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full border-b border-border bg-background px-4 pt-2 pb-4 shadow-pop"
        >
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={handleClose}
                  className="block rounded-lg px-3 py-2.5 font-medium hover:bg-surface-muted"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 border-t border-border pt-2">
              <Link
                href="/login"
                onClick={handleClose}
                className="block rounded-lg px-3 py-2.5 font-medium hover:bg-surface-muted"
              >
                Sign in
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
