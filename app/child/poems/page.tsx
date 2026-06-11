import { redirect } from "next/navigation";

/**
 * Poems & Rhymes is temporarily disabled while the Hinglish-leak fix
 * in /api/child/poems/generate is verified across more topics. The
 * dashboard tile is commented out in app/child/dashboard/page.tsx,
 * but a kid with a bookmark / direct URL would still land here — so
 * we bounce them to the dashboard rather than serve the (still
 * functional but un-tile-d) UI.
 *
 * To restore the feature:
 *   1. Delete this file
 *   2. Rename PoemsClient.tsx back to page.tsx
 *   3. Uncomment the Poems & Rhymes tile in
 *      app/child/dashboard/page.tsx
 */
export default function PoemsRedirect() {
  redirect("/child/dashboard");
}
