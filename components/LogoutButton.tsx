"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

interface Props {
  className?: string;
  variant?: "parent" | "child";
}

export default function LogoutButton({ className = "", variant = "parent" }: Props) {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className={className || "flex items-center gap-3 px-4 py-3 text-[#E96479] font-bold hover:bg-red-50 rounded-xl transition-all"}
      >
        <LogOut size={20} />
        Logout
      </button>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center">
            <div className="text-6xl mb-4">
              {variant === "child" ? "👋" : "🚪"}
            </div>
            <h3 className="text-xl font-bold text-[#4D455D] mb-2">
              {variant === "child" ? "Leaving so soon?" : "Sign out?"}
            </h3>
            <p className="text-[#707070] mb-6">
              {variant === "child"
                ? "Your progress is saved. You can come back anytime!"
                : "You'll need to sign in again to access your dashboard."}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-6 py-3 rounded-2xl font-bold text-[#707070] hover:bg-gray-100 transition-all"
              >
                Stay
              </button>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="bg-[#E96479] text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-[#D85368] transition-all active:scale-95"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
