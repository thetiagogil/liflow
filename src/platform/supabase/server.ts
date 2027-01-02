import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { z } from "zod";
import type { Database } from "./database.types";
import { cookieOptions, readSupabaseEnv } from "./env";

/**
 * The database, as the person who made this request. Never shared by two. What
 * it changes can be taken back when it has an `undoId`: see `undoChange`.
 */
export async function createClient(undoId?: string) {
  // First, so that Next.js never makes the page while it builds the app.
  const store = await cookies();
  const { url, key } = readSupabaseEnv();

  return createServerClient<Database>(url, key, {
    cookieOptions,
    global: undoId ? { headers: { "x-undo": z.uuid().parse(undoId) } } : {},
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

/** The database without a login, for the functions that a key opens. */
export function createKeyClient() {
  const { url, key } = readSupabaseEnv();

  return createPlainClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
