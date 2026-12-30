import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions, readSupabaseEnv } from "./env";

/**
 * Checks who makes a request, and renews their session when it is old.
 * `response` carries the renewed session, so it, or its cookies, must be sent.
 */
export async function readSession(request: NextRequest) {
  const { url, key } = readSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(changes, headers) {
        for (const { name, value } of changes) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of changes) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) {
          response.headers.set(name, value);
        }
      },
    },
  });

  // It checks the signature. The cookie alone could be made up by anyone.
  const { data } = await supabase.auth.getClaims();

  return { isLoggedIn: Boolean(data?.claims), response };
}
