import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import PaintCanvas from "@/components/draw/PaintCanvas";

/**
 * Drawing Studio — kid-facing paint app with template outlines.
 * Renders full-viewport (similar to the games) so the canvas gets
 * every pixel it can. The component itself is a `fixed inset-0`
 * client component; the server wrapper just gates on auth.
 */
export default async function ChildDrawPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }
  return <PaintCanvas />;
}
