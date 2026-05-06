"use client";

import { signIn } from "next-auth/react";
import { Shield, AlertTriangle } from "lucide-react";

export default function AdminLoginForm({ notAuthorized }: { notAuthorized: boolean }) {
  return (
    <div className="h-screen overflow-hidden bg-[#4D455D] flex items-center justify-center p-4">
      <div className="max-w-md w-full max-h-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="flex-shrink-0 p-5 sm:p-6 text-center bg-gradient-to-b from-[#4D455D] to-[#3A3448] text-white">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FFD93D] text-[#4D455D] flex items-center justify-center mx-auto mb-2 sm:mb-3">
            <Shield size={24} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold">WonderTales Admin</h1>
          <p className="text-white/60 text-xs mt-1 uppercase tracking-wider">
            Administrator Access
          </p>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4">
          {notAuthorized && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-xs sm:text-sm text-red-700">
              <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
              <p>
                This account does not have admin access. Sign in with an
                authorized admin account.
              </p>
            </div>
          )}

          <p className="text-center text-[#3D3548] text-xs sm:text-sm">
            Sign in with your authorized Google account to access the admin
            panel.
          </p>

          <button
            onClick={() => signIn("google", { callbackUrl: "/admin/dashboard" })}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-[#E5E5E5] hover:border-[#4D455D] text-[#3D3548] py-3 px-4 rounded-xl transition-all font-bold text-sm sm:text-base hover:shadow-lg active:scale-95"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Continue with Google
          </button>

          <div className="pt-3 border-t border-[#F0F0F0] text-center">
            <a
              href="/auth/signin"
              className="text-xs text-[#707070] hover:text-[#E96479] font-medium"
            >
              Not an admin? Go to user sign in
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
