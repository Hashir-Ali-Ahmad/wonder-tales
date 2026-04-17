import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function proxy(req) {
    const token = req.nextauth.token;
    const isParentPage = req.nextUrl.pathname.startsWith("/parent");
    const isChildPage = req.nextUrl.pathname.startsWith("/child");

    if (isParentPage && token?.role !== "parent" && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    if (isChildPage && token?.role !== "child") {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    const isAdminPage = req.nextUrl.pathname.startsWith("/admin");
    if (isAdminPage && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  },
);

export const config = {
  // API routes enforce auth in-handler via getServerSession + role checks.
  // This proxy only gates page routes.
  matcher: ["/parent/:path*", "/child/:path*", "/admin/:path*"],
};
