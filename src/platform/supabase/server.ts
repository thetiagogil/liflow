import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { cookieOptions, readSupabaseEnv } from "./env";

/** The database, as the person who made this request. Never shared by two. */
export async function createClient() {
  // First, so that Next.js never makes the page while it builds the app.
  const store = await cookies();
  const { url, key } = readSupabaseEnv();

  return createServerClient<Database>(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(changes) {
        try {
          for (const { name, value, options } of changes) {
            store.set(name, value, options);
          }
        } catch {
          // A page can't write cookies. The proxy has already renewed them.
        }
      },
    },
  });
}
