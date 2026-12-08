import { ShieldCheck } from "lucide-react";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { AdminSidebarNav } from "@/components/AdminSidebarNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requirePageAdmin("/admin");
  if (!admin) {
    return <AccessDenied />;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 text-slate-100">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-5 flex items-center gap-2.5 border-b border-slate-800 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Shopzy Admin
              </p>
              <p className="truncate text-xs text-slate-400">{admin.email}</p>
            </div>
          </div>

          <AdminSidebarNav />
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
