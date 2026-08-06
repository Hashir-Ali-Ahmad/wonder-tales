"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { joinChildRoom } from "@/lib/socket";

/**
 * Mounts once inside the kid portal. Joins the kid's socket room so
 * the parent can push live setting updates and any other kid-targeted
 * server events. Re-joins on session change.
 */
export default function ChildSocketInit() {
  const { data: session } = useSession();
  useEffect(() => {
    const id = session?.user?.id;
    if (!id || session?.user?.role !== "child") return;
    void joinChildRoom(id);
  }, [session?.user?.id, session?.user?.role]);
  return null;
}
