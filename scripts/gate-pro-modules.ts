/**
 * gate-pro-modules.ts — retrofit script for the ~38 Pro learning
 * modules.
 *
 * For every entry in lib/modules.ts with `tier: "pro"`, this script:
 *
 *   1. Finds the matching `app/child/<slug>/page.tsx` on disk
 *   2. If page.tsx is a "use client" component with a single default
 *      export, moves its body to a sibling `<PascalName>Interactive.tsx`
 *      with the default export renamed
 *   3. Overwrites page.tsx with a small server-component wrapper that
 *      calls `gateModulePage()` and renders either <UpgradeLock> or
 *      the interactive body
 *
 * Skips any module that already has a sibling file matching the
 * <PascalName>Interactive.tsx pattern (idempotent — safe to re-run).
 *
 * Skips fractions + heroes since those were done manually as the
 * pattern reference.
 *
 * Usage:
 *   tsx scripts/gate-pro-modules.ts               # dry run — print what it would do
 *   tsx scripts/gate-pro-modules.ts --apply       # actually mutate files
 *
 * After running with --apply, run `npm run build` and inspect the
 * child portal manually. Rollback = git restore.
 */

/* eslint-disable no-console */

import { readFile, writeFile, rename, access } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

import { MODULES } from "../lib/modules";

const ROOT = process.cwd();
const APPLY = process.argv.includes("--apply");

// Modules we did manually — skip.
const SKIP_SLUGS = new Set(["learn/math/fractions", "learn/pakistan/heroes"]);

interface Plan {
  slug: string;
  title: string;
  emoji: string;
  category: string;
  pageFile: string;
  interactiveName: string;
  interactiveFile: string;
  backHref: string;
}

/** Convert "learn/math/skip-count" → "SkipCount". */
function toPascal(slug: string): string {
  const last = slug.split("/").pop() ?? slug;
  return last
    .split(/[-_]/)
    .filter(Boolean)
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join("");
}

/** Best-effort emoji per category — small kid-friendly icon in the lock overlay. */
function emojiForCategory(cat: string): string {
  switch (cat) {
    case "english": return "📖";
    case "urdu":    return "✍️";
    case "math":    return "🧮";
    case "islamic": return "🕌";
    case "pakistan":return "🇵🇰";
    case "science": return "🔬";
    default:        return "✨";
  }
}

/** Given "learn/math/fractions" → "/child/learn/math". */
function backHrefFor(slug: string): string {
  const parts = slug.split("/");
  parts.pop();
  return "/child/" + parts.join("/");
}

async function fileExists(p: string): Promise<boolean> {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function collectPlans(): Promise<Plan[]> {
  const plans: Plan[] = [];
  for (const [slug, meta] of Object.entries(MODULES)) {
    if (meta.tier !== "pro") continue;
    if (SKIP_SLUGS.has(slug)) continue;
    const pageFile = path.join(ROOT, "app", "child", slug, "page.tsx");
    if (!existsSync(pageFile)) {
      console.warn(`[skip] ${slug}: page.tsx not found at ${pageFile}`);
      continue;
    }
    const interactiveName = `${toPascal(slug)}Interactive`;
    const interactiveFile = path.join(
      path.dirname(pageFile),
      `${interactiveName}.tsx`,
    );
    plans.push({
      slug,
      title: meta.title,
      emoji: emojiForCategory(meta.category),
      category: meta.category,
      pageFile,
      interactiveName,
      interactiveFile,
      backHref: backHrefFor(slug),
    });
  }
  return plans;
}

/**
 * Rewrites the ORIGINAL page.tsx source to use the interactive name
 * (replaces `export default function XxxPage()` with the new named
 * function). This becomes the interactive body file.
 */
function rewriteToInteractive(src: string, interactiveName: string): string | null {
  // Match `export default function <Name>(...)` — the standard pattern
  // we've seen in every Pro learn page so far.
  const re = /export\s+default\s+function\s+([A-Za-z0-9_]+)\s*\(/;
  const m = src.match(re);
  if (!m) return null;
  return src.replace(
    re,
    `// Renamed from default export → named ${interactiveName}. The\n` +
      `// route-level default export lives in the server-component\n` +
      `// page.tsx which gates on entitlements before rendering this.\n` +
      `export default function ${interactiveName}(`,
  );
}

function buildGatedPage(plan: Plan): string {
  return `import { gateModulePage } from "@/lib/module-gate";
import UpgradeLock from "@/components/billing/UpgradeLock";
import ${plan.interactiveName} from "./${plan.interactiveName}";

/**
 * /child/${plan.slug} — Pro module gate.
 *
 * See lib/module-gate.ts for the gate implementation and
 * app/child/learn/math/fractions/page.tsx for the canonical pattern.
 */
export default async function Page() {
  const gate = await gateModulePage("${plan.slug}");
  if (gate.locked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
        <UpgradeLock
          featureName={gate.meta?.title ?? ${JSON.stringify(plan.title)}}
          emoji="${plan.emoji}"
          backHref="${plan.backHref}"
        />
      </div>
    );
  }
  return <${plan.interactiveName} />;
}
`;
}

async function processPlan(plan: Plan): Promise<"skip" | "would-do" | "done"> {
  if (await fileExists(plan.interactiveFile)) {
    return "skip";
  }
  const src = await readFile(plan.pageFile, "utf8");
  const rewritten = rewriteToInteractive(src, plan.interactiveName);
  if (!rewritten) {
    console.warn(`[skip] ${plan.slug}: no matching default export in page.tsx`);
    return "skip";
  }
  if (!APPLY) return "would-do";

  // Write the interactive body first…
  await writeFile(plan.interactiveFile, rewritten, "utf8");
  // …then overwrite page.tsx with the server wrapper.
  await writeFile(plan.pageFile, buildGatedPage(plan), "utf8");
  return "done";
}

async function main(): Promise<void> {
  const plans = await collectPlans();
  console.log(
    `Collected ${plans.length} Pro modules${APPLY ? " (APPLYING)" : " (dry-run — pass --apply to mutate files)"}.`,
  );
  const counts = { done: 0, wouldDo: 0, skipped: 0 };
  for (const plan of plans) {
    const outcome = await processPlan(plan);
    if (outcome === "done") counts.done++;
    else if (outcome === "would-do") counts.wouldDo++;
    else counts.skipped++;
    console.log(`  [${outcome}] ${plan.slug}  →  ${plan.interactiveName}.tsx`);
  }
  console.log("\nSummary:");
  console.log(`  applied:   ${counts.done}`);
  console.log(`  would-do:  ${counts.wouldDo}`);
  console.log(`  skipped:   ${counts.skipped}`);
  if (!APPLY && counts.wouldDo > 0) {
    console.log("\nRun again with --apply to mutate files.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
