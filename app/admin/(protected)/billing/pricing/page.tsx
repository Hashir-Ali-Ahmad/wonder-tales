import { DollarSign, ExternalLink } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import PricingConfig from "@/models/PricingConfig";
import User from "@/models/User";
import PricingRow, { type PricingRowData } from "@/components/admin/PricingRow";

export const dynamic = "force-dynamic";

/**
 * /admin/billing/pricing
 *
 * Admin surface for editing tier prices. See freeVSpro.md §8 (Pricing
 * tab) for the full spec.
 *
 * Server-renders the grid of PricingConfig rows joined with the last
 * editor's name. The row component handles the edit flow, migration
 * checkbox, and Stripe Price rotation.
 */
export default async function AdminPricingPage() {
  await dbConnect();
  const rows = await PricingConfig.find({}).sort({ sku: 1 }).lean();

  const adminIds = Array.from(
    new Set(rows.map((r) => r.lastEditedByAdminId).filter(Boolean)),
  );
  const admins = adminIds.length
    ? await User.find({ _id: { $in: adminIds } }).select("email name").lean()
    : [];
  const adminMap = new Map(admins.map((a) => [String(a._id), a]));

  const uiRows: PricingRowData[] = rows.map((r) => {
    const lastEditor = r.lastEditedByAdminId
      ? adminMap.get(String(r.lastEditedByAdminId))
      : null;
    return {
      sku: r.sku,
      displayName: r.displayName,
      currency: r.currency,
      amountCents: r.amountCents,
      interval: r.interval ?? null,
      stripePriceId: r.stripePriceId ?? null,
      stripeProductId: r.stripeProductId ?? null,
      archivedCount: r.archivedPriceIds?.length ?? 0,
      lastEditedAt: r.lastEditedAt?.toISOString() ?? null,
      lastEditorEmail: lastEditor?.email ?? lastEditor?.name ?? null,
    };
  });

  return (
    <div className="max-w-4xl mx-auto space-y-5 sm:space-y-7 min-w-0 pb-10">
      <header>
        <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-1">
          <DollarSign size={12} />
          Live pricing
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
          Plan prices
        </h1>
        <p className="mt-1 text-sm font-bold text-white/70">
          Edit any tier price. A new Stripe Price is created and the old
          one archived — existing subscribers keep their locked-in rate
          unless you tick the migrate box.
        </p>
      </header>

      {uiRows.length === 0 ? (
        <div className="wt-card p-8 text-center">
          <p className="text-sm font-bold text-white/75">No pricing rows found.</p>
          <p className="mt-1 text-xs font-bold text-white/50">
            Run <code className="bg-white/10 px-1.5 py-0.5 rounded">npm run seed:pricing:stripe</code> to seed defaults.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {uiRows.map((row) => (
            <PricingRow key={row.sku} row={row} />
          ))}
        </div>
      )}

      <div className="wt-card p-4">
        <p className="text-[11px] font-black uppercase tracking-widest text-white/60 mb-2 inline-flex items-center gap-1.5">
          <ExternalLink size={11} />
          Stripe dashboard
        </p>
        <p className="text-[11px] font-bold text-white/70 leading-relaxed">
          Live edits happen through Stripe&apos;s API — you can inspect
          the created Prices at{" "}
          <a
            href="https://dashboard.stripe.com/test/prices"
            target="_blank"
            rel="noreferrer"
            className="text-[#FFD93D] hover:underline"
          >
            dashboard.stripe.com/test/prices
          </a>
          . Existing subscribers stay on their old Price until they cancel
          or you migrate them here.
        </p>
      </div>
    </div>
  );
}
