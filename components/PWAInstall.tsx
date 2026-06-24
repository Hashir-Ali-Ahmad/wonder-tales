"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X } from "lucide-react";

// Routes where the floating install prompt has no business — e.g.
// print-preview pages where it would otherwise land in the saved PDF.
const SUPPRESS_INSTALL_BANNER_PATHS = [
  "/story-print",
  "/child/certificate",
  "/parent/report",
];

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PWAInstall() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const pathname = usePathname();
  const suppressedRoute =
    pathname &&
    SUPPRESS_INSTALL_BANNER_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    // Register service worker.
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // SW registration failed — non-fatal in dev.
      });
    }

    // Capture the install prompt.
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!installPrompt || dismissed || suppressedRoute) return null;

  const handleInstall = async () => {
    await installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  return (
    <div
      data-pwa-install
      className="pwa-install-banner fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white rounded-2xl shadow-2xl border-2 border-[#FFD93D] p-4 z-50 flex items-center gap-3"
    >
      <div className="w-12 h-12 bg-[#E96479] rounded-xl flex items-center justify-center text-white flex-shrink-0">
        <Download size={24} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-black text-[#4D455D] text-sm">Install WonderTales</p>
        <p className="text-xs text-[#707070]">Add to home screen for a full-screen kid experience!</p>
      </div>
      <div className="flex flex-col gap-1 flex-shrink-0">
        <button
          onClick={handleInstall}
          className="bg-[#E96479] text-white px-3 py-1.5 rounded-xl font-bold text-xs hover:bg-[#D85368] transition-colors"
        >
          Install
        </button>
        <button
          onClick={() => setDismissed(true)}
          className="text-[#A0A0A0] hover:text-[#707070] transition-colors p-1 self-center"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
