import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/platform/supabase/proxy";

/** The only pages that open without a session. */
const openPages = ["/login", "/forgot-password", "/new-password", "/offline"];

export async function proxy(request: NextRequest) {
  const { isLoggedIn, response } = await readSession(request);
  const { pathname } = request.nextUrl;

  if (!isLoggedIn && !openPages.includes(pathname)) {
    return redirect("/login", request, response);
  }
  if (isLoggedIn && pathname === "/login") {
    return redirect("/", request, response);
  }

  return response;
}

function redirect(to: string, request: NextRequest, response: NextResponse) {
  const redirection = NextResponse.redirect(new URL(to, request.url));

  for (const cookie of response.cookies.getAll()) {
    redirection.cookies.set(cookie);
  }

  return redirection;
}

export const config = {
  // Everything but files: the ones that Next.js makes, such as styles, and the
  // ones a phone reads to install the app. An assistant has a key and no
  // session, so its address checks by itself.
  matcher: [
    "/((?!_next/static|_next/image|mcp$|manifest.webmanifest$|sw.js$|(?:apple-)?icon[^/]*$).*)",
  ],
};
