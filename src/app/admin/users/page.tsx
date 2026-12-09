import Link from "next/link";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { getAdminUsersList } from "@/lib/services/admin.service";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const admin = await requirePageAdmin("/admin/users");
  if (!admin) return <AccessDenied />;

  const sp = await searchParams;
  const search = sp.search || "";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await getAdminUsersList({ search, page, limit: 15 });

  function buildUrl(nextPage: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("page", String(nextPage));
    return `/admin/users?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Registered Users</h1>
        <p className="mt-1 text-sm text-slate-400">
          Customer and administrator directory with order counts.
        </p>
      </div>

      <form
        action="/admin/users"
        method="GET"
        className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-4"
      >
        <label htmlFor="admin-user-search" className="sr-only">
          Search users by name or email
        </label>
        <input
          id="admin-user-search"
          name="search"
          type="search"
          defaultValue={search}
          placeholder="Search by name or email..."
          className="min-w-64 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder:text-slate-500"
        />
        <button
          type="submit"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Search
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Orders</th>
              <th className="px-5 py-3.5">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {result.users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-800/40">
                <td className="px-5 py-3.5 font-semibold text-white">
                  {u.name}
                </td>
                <td className="px-5 py-3.5 text-slate-300">{u.email}</td>
                <td className="px-5 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      u.role === "ADMIN"
                        ? "bg-indigo-500/20 text-indigo-300"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-5 py-3.5 font-semibold text-white">
                  {u.orderCount}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-400">
                  {formatDateTime(u.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Page {result.page} of {result.totalPages} ({result.total} users)
          </span>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link
                href={buildUrl(result.page - 1)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
              >
                Previous
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link
                href={buildUrl(result.page + 1)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
