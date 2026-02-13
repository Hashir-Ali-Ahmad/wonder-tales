import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAuth = !!token;
    const isParentPage = req.nextUrl.pathname.startsWith("/parent");
    const isChildPage = req.nextUrl.pathname.startsWith("/child");

    if (isParentPage && token?.role !== "parent" && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    if (isChildPage && token?.role !== "child") {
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
  matcher: ["/parent/:path*", "/child/:path*", "/api/protected/:path*"],
};
