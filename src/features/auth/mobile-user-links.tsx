import Link from "next/link";
import { signOut } from "./actions";
import { getCurrentUser } from "./session";

const linkStyles =
  "block w-full rounded-lg px-3 py-2.5 text-left font-medium hover:bg-surface-muted";

export default async function MobileUserLinks() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link href="/login" className={linkStyles}>
        Sign in
      </Link>
    );
  }

  return (
    <>
      <p className="px-3 pb-1 text-xs text-muted">{user.email}</p>
      <Link href="/account" className={linkStyles}>
        My bookings
      </Link>
      {user.role === "admin" && (
        <Link href="/admin" className={linkStyles}>
          Admin
        </Link>
      )}
      <form action={signOut}>
        <button type="submit" className={linkStyles}>
          Sign out
        </button>
      </form>
    </>
  );
}
