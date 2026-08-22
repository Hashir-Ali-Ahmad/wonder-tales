import { Settings } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import AppSettings from "@/models/AppSettings";
import User from "@/models/User";
import { getSystemSettings, getDefaultSettings } from "@/lib/system-settings";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

/**
 * /admin/billing/settings
 *
 * Admin surface for AppSettings — the system-wide knobs that used to
 * live in env vars:
 *
 *   • Free-tier quotas (kid cap, story quota, story cooldown)
 *   • Pro-tier kid cap
 *   • Institutional Lifetime guardrails (min price USD/PKR, max kids,
 *     default kids, payment link TTL)
 *
 * Env vars remain the install-time defaults. Any field the admin sets
 * here overrides the env. Reset button wipes the singleton and falls
 * back to env everywhere.
 */
export default async function AdminSettingsPage() {
  await dbConnect();
  const [settings, defaults, doc] = await Promise.all([
    getSystemSettings(),
    Promise.resolve(getDefaultSettings()),
    AppSettings.findOne({ key: "singleton" }).lean(),
  ]);

  const lastEditor = doc?.lastEditedByAdminId
    ? await User.findById(doc.lastEditedByAdminId).select("email name").lean()
    : null;

  return (
    <div className="max-w-3xl mx-auto space-y-5 sm:space-y-7 min-w-0 pb-10">
      <header>
        <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-1">
          <Settings size={12} />
          System settings
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
          Plan limits &amp; guardrails
        </h1>
        <p className="mt-1 text-sm font-bold text-white/70">
          Change any tier limit or Lifetime guardrail without a redeploy.
          Env vars stay as install-time defaults — anything you set here
          overrides them. Cache refreshes within 30 seconds.
        </p>
        {lastEditor && doc?.lastEditedAt ? (
          <p className="mt-2 text-[11px] font-bold text-white/50">
            Last edited by <span className="text-white/80">{lastEditor.email ?? lastEditor.name}</span> on{" "}
            {new Date(doc.lastEditedAt).toLocaleString("en-GB")}
          </p>
        ) : (
          <p className="mt-2 text-[11px] font-bold text-white/50">
            Never edited — using install-time defaults.
          </p>
        )}
      </header>

      <SettingsForm settings={settings} defaults={defaults} />
    </div>
  );
}
