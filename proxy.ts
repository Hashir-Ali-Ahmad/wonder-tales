import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function proxy(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;
    const isParentPage = pathname.startsWith("/parent");
    const isChildPage = pathname.startsWith("/child");
    const isAdminSubPage = pathname.startsWith("/admin/");

    if (isParentPage && token?.role !== "parent" && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    if (isChildPage && token?.role !== "child") {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    if (isAdminSubPage && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  },
  {
    callbacks: {
      // /admin is the admin login page — allow unauthenticated access.
      authorized: ({ token, req }) =>
        req.nextUrl.pathname === "/admin" || !!token,
    },
  },
);

export const config = {
  // API routes enforce auth in-handler via getServerSession + role checks.
  // This proxy only gates page routes.
  matcher: ["/parent/:path*", "/child/:path*", "/admin/:path*"],
};
