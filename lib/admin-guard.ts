import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import type { Session } from "next-auth";

/**
 * Shared admin-only auth guard for /api/admin/* routes.
 *
 * Usage:
 *   export async function POST(req: Request) {
 *     const guard = await requireAdmin();
 *     if (guard.error) return guard.error;
 *     // …proceed with `guard.session.user.id` as the acting admin's id…
 *   }
 *
 * On failure returns 401 (no session) or 403 (wrong role) with a JSON
 * error body. Every admin action gets its admin id logged into
 * PaymentEvent so this guard is essential — never inline the role
 * check in each route.
 */
export async function requireAdmin(): Promise<
  | { error: null; session: Session; adminId: string }
  | { error: Response; session: null; adminId: null }
> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return {
      error: NextResponse.json({ error: "Not signed in" }, { status: 401 }),
      session: null,
      adminId: null,
    };
  }
  if (session.user.role !== "admin") {
    return {
      error: NextResponse.json({ error: "Admins only" }, { status: 403 }),
      session: null,
      adminId: null,
    };
  }
  return { error: null, session, adminId: String(session.user.id) };
}
