import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verifySession } from "./lib/session-token";

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/login" || path === "/register") return NextResponse.next();
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token || !(await verifySession(token))) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}
export const config = { matcher: ["/", "/transactions", "/analytics", "/categories", "/settings"] };
