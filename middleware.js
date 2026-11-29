import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isValidSessionToken } from "./lib/admin-auth";

// Keeps the admin panel private: anyone without a valid session cookie
// is sent to /admin/login. The check is a signed token (see
// lib/admin-auth.js), verified here so no admin page is ever rendered
// for a signed-out visitor. Also forwards the pathname as a header so
// the admin layout can render the login page without the panel chrome.
export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const authed = await isValidSessionToken(token);

  const pass = () => {
    const reqHeaders = new Headers(request.headers);
    reqHeaders.set("x-pathname", pathname);
    return NextResponse.next({ request: { headers: reqHeaders } });
  };

  if (pathname === "/admin/login") {
    if (authed) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return pass();
  }

  if (!authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return pass();
}

export const config = {
  matcher: ["/admin/:path*"],
};
