/** No script in the page can read the session, and online it needs https. */
export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};

/** The address and the public key of the database. See docs/data.md. */
export function readSupabaseEnv() {
  // Written out in full, because Next.js replaces these names in the build.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("The Supabase values are missing. See docs/data.md.");
  }

  return { url, key };
}
