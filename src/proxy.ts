import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const token = getSessionCookie(request, { cookiePrefix: "farmerbd", cookieName: "backend_token" });
  if (token) headers.set("authorization", `Bearer ${token}`);
  else headers.delete("authorization");
  headers.delete("cookie"); 
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: "/api/((?!session/).*)", 
};