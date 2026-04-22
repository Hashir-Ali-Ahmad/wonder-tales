"use client";

import { signIn } from "next-auth/react";
import { Shield, AlertTriangle } from "lucide-react";

export default function AdminLoginForm({ notAuthorized }: { notAuthorized: boolean }) {
  return (
    <div className="min-h-screen bg-[#4D455D] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-8 text-center bg-gradient-to-b from-[#4D455D] to-[#3A3448] text-white">
          <div className="w-16 h-16 rounded-2xl bg-[#FFD93D] text-[#4D455D] flex items-center justify-center mx-auto mb-4">
            <Shield size={32} />
          </div>
          <h1 className="text-2xl font-bold">WonderTales Admin</h1>
          <p className="text-white/60 text-sm mt-1 uppercase tracking-wider">
            Administrator Access
          </p>
        </div>

        <div className="p-8 space-y-6">
          {notAuthorized && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertTriangle size={18} className="flex-shrink-0 mt-0.5" />
              <p>
                This account does not have admin access. Sign in with an
                authorized admin account.
              </p>
            </div>
          )}

          <p className="text-center text-[#4D455D] text-sm">
            Sign in with your authorized Google account to access the admin
            panel.
          </p>

          <button
            onClick={() => signIn("google", { callbackUrl: "/admin/dashboard" })}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-[#E5E5E5] hover:border-[#4D455D] text-[#4D455D] py-4 px-6 rounded-xl transition-all font-bold hover:shadow-lg active:scale-95"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Continue with Google
          </button>

          <div className="pt-4 border-t border-[#F0F0F0] text-center">
            <a
              href="/auth/signin"
              className="text-sm text-[#707070] hover:text-[#E96479] font-medium"
            >
              Not an admin? Go to user sign in
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
