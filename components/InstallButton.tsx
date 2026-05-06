"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, Check } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Module-level cache so the prompt event captured on initial load can
// be triggered by any InstallButton instance later in the session.
let savedPrompt: BeforeInstallPromptEvent | null = null;
let captured = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

function installAppListener() {
  if (captured || typeof window === "undefined") return;
  captured = true;
  window.addEventListener("beforeinstallprompt", (e: Event) => {
    e.preventDefault();
    savedPrompt = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    savedPrompt = null;
    notify();
  });
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari standalone bit
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function isiOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

/**
 * Always-visible "Install WonderTales" button. Delegates to the saved
 * beforeinstallprompt on Chromium; on iOS opens a help modal explaining
 * the Share → Add to Home Screen flow (iOS doesn't expose programmatic
 * install). Hidden once the app is already running standalone.
 */
export default function InstallButton({
  variant = "primary",
}: {
  variant?: "primary" | "ghost";
}) {
  const [, force] = useState(0);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    installAppListener();
    setInstalled(isStandalone());
    const onChange = () => force((n) => n + 1);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  if (installed) {
    return (
      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-green-50 border border-green-200 text-green-700 font-bold text-sm">
        <Check size={16} /> Already installed
      </span>
    );
  }

  const onClick = async () => {
    if (savedPrompt) {
      try {
        await savedPrompt.prompt();
        const choice = await savedPrompt.userChoice;
        if (choice.outcome === "accepted") {
          savedPrompt = null;
          notify();
        }
      } catch {}
      return;
    }
    if (isiOS()) {
      setShowIosHelp(true);
      return;
    }
    // No saved prompt and not iOS — direct user via help modal anyway.
    setShowIosHelp(true);
  };

  const styles =
    variant === "primary"
      ? "bg-[#E96479] hover:bg-[#D85368] text-white"
      : "bg-white border-2 border-[#E5E5E5] text-[#3D3548] hover:border-[#E96479]";

  return (
    <>
      <button
        onClick={onClick}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-sm shadow-sm hover:shadow-md transition-all active:scale-95 min-h-[44px] ${styles}`}
      >
        <Download size={16} />
        Install WonderTales
      </button>

      {showIosHelp && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowIosHelp(false)}
          className="fixed inset-0 z-[10000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-[#FFD93D]/30 flex items-center justify-center text-[#D9536C]">
                <Smartphone size={20} />
              </div>
              <h3 className="text-lg font-black text-[#3D3548]">Install WonderTales</h3>
            </div>
            {isiOS() ? (
              <ol className="space-y-2 text-sm font-bold text-[#3D3548]/85 mb-4 list-decimal pl-5">
                <li>Tap the <strong>Share</strong> button at the bottom of Safari.</li>
                <li>Scroll and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> in the top-right corner.</li>
              </ol>
            ) : (
              <div className="text-sm font-bold text-[#3D3548]/85 mb-4 space-y-2">
                <p>To install on this browser:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Chrome / Edge:</strong> open the menu (⋮) and choose{" "}
                    <strong>Install WonderTales</strong>.
                  </li>
                  <li>
                    <strong>Safari (Mac):</strong> File menu →{" "}
                    <strong>Add to Dock…</strong>
                  </li>
                  <li>
                    <strong>Firefox:</strong> install isn&apos;t supported — use Chrome
                    or Edge instead.
                  </li>
                </ul>
              </div>
            )}
            <button
              onClick={() => setShowIosHelp(false)}
              className="w-full bg-[#3D3548] hover:bg-[#2D2538] text-white px-4 py-3 rounded-full font-black text-sm transition-colors active:scale-95"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
