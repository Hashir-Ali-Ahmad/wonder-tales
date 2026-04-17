/**
 * Shared auth helper for checking parent-level access.
 * Admins can do everything parents can.
 */
export function isParentOrAdmin(role: string | undefined): boolean {
  return role === "parent" || role === "admin";
}
