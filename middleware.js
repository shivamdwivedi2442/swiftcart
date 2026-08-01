import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req) {
  const url = req.nextUrl.pathname;
  const token = req.cookies.get("token")?.value;

  // ADMIN ROUTES PROTECTION
  if (url.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth", req.url));
    }

    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);

      if (payload.role !== "admin" && payload.role !== "superadmin") {
        return NextResponse.redirect(new URL("/", req.url));
      }
    } catch (error) {
      return NextResponse.redirect(new URL("/auth", req.url));
    }
  }

  
  // SELLER ROUTES PROTECTION
  if (url.startsWith("/seller")) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth", req.url));
    }

    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);

      if (payload.role !== "seller" && payload.role !== "admin" && payload.role !== "superadmin") {
        return NextResponse.redirect(new URL("/", req.url));
      }
    } catch (error) {
      return NextResponse.redirect(new URL("/auth", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/seller/:path*"],
};