"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { UserMenu } from "./UserMenu";
import { MobileNav } from "./MobileNav";
import type { SessionUser } from "@/lib/auth-helpers";

export function NavbarAuthActions() {
  const { data: session, status } = useSession();

  const user: SessionUser | null =
    status === "authenticated" && session?.user?.id
      ? {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
          image: session.user.image,
          role: session.user.role ?? "USER",
        }
      : null;

  return (
    <>
      {user?.role === "ADMIN" && (
        <Link
          href="/admin"
          className="hidden rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 md:inline-flex"
        >
          Admin Panel
        </Link>
      )}

      {status === "loading" ? (
        <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200" />
      ) : user ? (
        <UserMenu user={user} />
      ) : (
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="hidden rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-slate-800 sm:inline-flex"
          >
            Register
          </Link>
        </div>
      )}

      <MobileNav user={user} />
    </>
  );
}
