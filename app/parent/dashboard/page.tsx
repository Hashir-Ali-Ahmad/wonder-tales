import { Plus, Users, BookOpen, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function ParentDashboard() {
  const session = await getServerSession(authOptions);
  await dbConnect();

  const children = await Child.find({ parentId: (session?.user as any).id });

  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-[#FFD93D]/20 rounded-2xl flex items-center justify-center text-[#E96479]">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#707070]">Children</p>
            <p className="text-2xl font-bold text-[#4D455D]">{children.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#707070]">Avg. XP</p>
            <p className="text-2xl font-bold text-[#4D455D]">1,240</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#707070]">Stories Read</p>
            <p className="text-2xl font-bold text-[#4D455D]">42</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-[#FFD93D]/20 rounded-2xl flex items-center justify-center text-[#E96479]">
            <Star size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#707070]">Quizzes done</p>
            <p className="text-2xl font-bold text-[#4D455D]">18</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Children List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#4D455D]">Family Members</h2>
            <Link href="/parent/children" className="text-[#E96479] font-bold text-sm hover:underline">Manage all</Link>
          </div>
          
          {children.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-dashed border-[#E5E5E5] p-12 text-center">
              <div className="w-16 h-16 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto mb-4 text-[#707070]">
                <Plus size={32} />
              </div>
              <h3 className="font-bold text-[#4D455D] text-lg">No kids added yet</h3>
              <p className="text-[#707070] mb-6">Create a profile for your child to start their magical adventure!</p>
              <Link href="/parent/children" className="bg-[#E96479] text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:shadow-red-200 transition-all active:scale-95 inline-block">
                Add Child Profile
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {children.map((child) => (
                <div key={child._id} className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:border-[#FFD93D] transition-all group">
                  <div className="w-16 h-16 bg-[#FFD93D]/20 rounded-full border-2 border-[#FFD93D] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                    {child.avatar || "👶"}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-[#4D455D] text-lg">{child.name}</h3>
                    <p className="text-xs text-[#707070] font-medium uppercase tracking-wider mb-2">Level {child.progress?.level || 1}</p>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#E96479]" 
                        style={{ width: `${(child.progress?.xp % 100) || 20}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Activity (Placeholder for Socket.io) */}
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5]">
          <h2 className="text-xl font-bold text-[#4D455D] mb-6 flex items-center gap-2">
            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
            Live Activity
          </h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-2 bg-[#E96479] rounded-full"></div>
              <div>
                <p className="text-sm font-bold text-[#4D455D]">System initialized</p>
                <p className="text-xs text-[#707070]">WonderTales is ready for stories.</p>
                <p className="text-[10px] text-[#A0A0A0] mt-1 uppercase font-bold tracking-tighter">Just now</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
