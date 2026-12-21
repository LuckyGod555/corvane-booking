import { CalendarDays, LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Avatar from "@/components/ui/avatar";
import ButtonLink from "@/components/ui/button-link";
import Menu, { menuItemStyles } from "@/components/ui/menu";
import { signOut } from "./actions";
import { getCurrentUser } from "./session";

export default async function UserNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <ButtonLink href="/login" variant="ghost" className="hidden md:inline-flex">
        Sign in
      </ButtonLink>
    );
  }

  const name = user.fullName || user.email;

  return (
    <div className="hidden md:block">
      <Menu label="Account menu" trigger={<Avatar name={name} size="sm" />}>
        <div className="border-b border-border px-3 pt-2 pb-2.5">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
        <div className="pt-1">
          <Link href="/account" className={menuItemStyles}>
            <CalendarDays aria-hidden className="size-4 text-muted" />
            My bookings
          </Link>
          {user.role === "admin" && (
            <Link href="/admin" className={menuItemStyles}>
              <ShieldCheck aria-hidden className="size-4 text-muted" />
              Admin
            </Link>
          )}
          <form action={signOut}>
            <button type="submit" className={menuItemStyles}>
              <LogOut aria-hidden className="size-4 text-muted" />
              Sign out
            </button>
          </form>
        </div>
      </Menu>
    </div>
  );
}
