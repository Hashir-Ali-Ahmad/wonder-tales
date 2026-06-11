import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Child from "@/models/Child";
import { formatShortDate } from "@/lib/format-date";

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") redirect("/admin");

  await dbConnect();

  const parents = await User.find().sort({ createdAt: -1 }).lean();
  const children = await Child.find().sort({ createdAt: -1 }).lean();

  // Map parentId -> child count.
  const childCountMap = new Map<string, number>();
  for (const c of children) {
    const pid = String(c.parentId);
    childCountMap.set(pid, (childCountMap.get(pid) || 0) + 1);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Users size={22} className="flex-shrink-0" /> User Management
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {parents.length} parents, {children.length} children registered.
        </p>
      </div>

      {/* Parents */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-gray-700 mb-3">Parents</h2>

        {/* Mobile: card list */}
        <ul className="md:hidden space-y-2">
          {parents.map((p) => (
            <li
              key={String(p._id)}
              className="bg-white p-3 rounded-2xl border border-gray-200 flex items-center gap-3 min-w-0"
            >
              {p.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={p.image as string}
                  alt=""
                  className="w-9 h-9 rounded-full flex-shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold flex-shrink-0">
                  {((p.name as string) || (p.email as string) || "?").slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-800 text-sm truncate">
                  {(p.name as string) || "—"}
                </p>
                <p className="text-xs text-gray-500 truncate">{p.email as string}</p>
                <div className="text-[11px] text-gray-400 mt-0.5 flex flex-wrap gap-x-2">
                  <span className={`px-1.5 rounded text-[10px] font-bold uppercase ${
                    p.role === "admin"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-blue-100 text-blue-700"
                  }`}>
                    {p.role as string}
                  </span>
                  <span>{childCountMap.get(String(p._id)) || 0} kids</span>
                  {p.createdAt && (
                    <span>
                      Joined {formatShortDate(p.createdAt as string | undefined)}
                    </span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Tablet+: full table */}
        <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold">
              <tr>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-left">Role</th>
                <th className="p-4 text-left">Kids</th>
                <th className="p-4 text-left">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {parents.map((p) => (
                <tr key={String(p._id)} className="hover:bg-gray-50">
                  <td className="p-4 font-bold text-gray-800">
                    <div className="flex items-center gap-2 min-w-0">
                      {p.image && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={p.image as string}
                          alt=""
                          className="w-8 h-8 rounded-full flex-shrink-0"
                        />
                      )}
                      <span className="truncate">{(p.name as string) || "—"}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">
                    <span className="block max-w-xs truncate">{p.email as string}</span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-lg text-xs font-bold uppercase whitespace-nowrap ${
                      p.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                    }`}>
                      {p.role as string}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600 tabular-nums">{childCountMap.get(String(p._id)) || 0}</td>
                  <td className="p-4 text-gray-400 text-xs whitespace-nowrap">
                    {formatShortDate(p.createdAt as string | undefined)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Children */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-gray-700 mb-3">Children</h2>

        <ul className="md:hidden space-y-2">
          {children.map((c) => (
            <li
              key={String(c._id)}
              className="bg-white p-3 rounded-2xl border border-gray-200 flex items-center gap-3 min-w-0"
            >
              <span className="text-2xl flex-shrink-0">{(c.avatar as string) || "👶"}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-800 text-sm truncate">{c.name as string}</p>
                <p className="text-xs text-blue-600 font-medium truncate">@{c.username as string}</p>
              </div>
              <div className="flex-shrink-0 text-right">
                <p className="text-[10px] uppercase text-gray-400 font-bold">Lv {(c.progress as any)?.level || 1}</p>
                <p className="text-xs font-bold text-gray-700 tabular-nums">
                  {(c.progress as any)?.xp || 0} XP
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold">
              <tr>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Username</th>
                <th className="p-4 text-left">Level</th>
                <th className="p-4 text-left">XP</th>
                <th className="p-4 text-left">Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {children.map((c) => (
                <tr key={String(c._id)} className="hover:bg-gray-50">
                  <td className="p-4 font-bold text-gray-800">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl flex-shrink-0">{(c.avatar as string) || "👶"}</span>
                      <span className="truncate">{c.name as string}</span>
                    </div>
                  </td>
                  <td className="p-4 text-blue-600 font-medium truncate">@{c.username as string}</td>
                  <td className="p-4 text-gray-600 tabular-nums">{(c.progress as any)?.level || 1}</td>
                  <td className="p-4 text-gray-600 tabular-nums">{(c.progress as any)?.xp || 0}</td>
                  <td className="p-4 text-gray-600 tabular-nums">{((c.progress as any)?.badges || []).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
