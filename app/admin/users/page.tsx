import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Child from "@/models/Child";

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") redirect("/auth/signin");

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
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Users size={24} /> User Management
        </h1>
        <p className="text-gray-500 mt-1">
          {parents.length} parents, {children.length} children registered.
        </p>
      </div>

      {/* Parents */}
      <div>
        <h2 className="text-lg font-bold text-gray-700 mb-3">Parents</h2>
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold">
              <tr>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-left">Role</th>
                <th className="p-4 text-left">Children</th>
                <th className="p-4 text-left">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {parents.map((p) => (
                <tr key={String(p._id)} className="hover:bg-gray-50">
                  <td className="p-4 font-bold text-gray-800 flex items-center gap-2">
                    {p.image && (
                      <img src={p.image as string} alt="" className="w-8 h-8 rounded-full" />
                    )}
                    {(p.name as string) || "—"}
                  </td>
                  <td className="p-4 text-gray-600">{p.email as string}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-lg text-xs font-bold uppercase ${
                      p.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                    }`}>
                      {p.role as string}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">{childCountMap.get(String(p._id)) || 0}</td>
                  <td className="p-4 text-gray-400 text-xs">
                    {p.createdAt ? new Date(p.createdAt as string).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Children */}
      <div>
        <h2 className="text-lg font-bold text-gray-700 mb-3">Children</h2>
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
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
                  <td className="p-4 font-bold text-gray-800 flex items-center gap-2">
                    <span className="text-xl">{(c.avatar as string) || "👶"}</span>
                    {c.name as string}
                  </td>
                  <td className="p-4 text-blue-600 font-medium">@{c.username as string}</td>
                  <td className="p-4 text-gray-600">{(c.progress as any)?.level || 1}</td>
                  <td className="p-4 text-gray-600">{(c.progress as any)?.xp || 0}</td>
                  <td className="p-4 text-gray-600">{((c.progress as any)?.badges || []).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
