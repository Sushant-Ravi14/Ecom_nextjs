import { getSessionUser } from "@/lib/auth-helpers";
import { AccountSidebarNav } from "@/components/AccountSidebarNav";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
          {user && (
            <div className="mb-4 border-b border-slate-100 pb-4">
              <p className="truncate text-sm font-bold text-slate-900">
                {user.name}
              </p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          )}

          <AccountSidebarNav />
        </aside>

        <div>{children}</div>
      </div>
    </div>
  );
}
