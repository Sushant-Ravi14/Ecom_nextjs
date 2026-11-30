import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import type { UserRole } from "@/models/User";

export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: session.user.role ?? "USER",
  };
}

/**
 * Use inside Server Actions and Route Handlers to require an authenticated user.
 */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new UnauthorizedError("Please sign in to continue.");
  }
  return user;
}

/**
 * Use inside Server Actions and Route Handlers to require an ADMIN user.
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new ForbiddenError("Administrator access required.");
  }
  return user;
}

/**
 * Use inside protected Server Component pages to redirect guests to login.
 */
export async function requirePageUser(
  callbackPath: string
): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  return user;
}

/**
 * Use inside Admin Server Component pages:
 * - Guest -> redirects to login with callbackUrl
 * - Non-admin -> returns null so page/layout renders Access Denied (not 404)
 */
export async function requirePageAdmin(
  callbackPath = "/admin"
): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  if (user.role !== "ADMIN") {
    return null;
  }
  return user;
}
