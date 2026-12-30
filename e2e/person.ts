import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { test as base } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/platform/supabase/database.types";
import { logIn } from "./log-in";

type Person = {
  email: string;
  password: string;
  /** The database as this person sees it, to add examples fast. */
  database: SupabaseClient<Database>;
};

type Tools = {
  /** Someone new, with nothing yet. They go away after the test. */
  person: Person;
  /** The same person, already on Início. */
  home: void;
};

/** Tests that write use their own person, never Ana or Rui. */
export const test = base.extend<Tools, { local: Record<string, string> }>({
  local: [
    async ({}, provide) => {
      const status = execFileSync("supabase", ["status", "-o", "json"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
      await provide(JSON.parse(status.slice(status.indexOf("{"))));
    },
    { scope: "worker" },
  ],

  person: async ({ local }, provide) => {
    const url = local.API_URL!;
    const options = { auth: { persistSession: false } };
    const admin = createClient(url, local.SECRET_KEY!, options);
    const email = `test-${randomUUID()}@example.com`;
    const password = "liflow-local";

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;

    const database = createClient<Database>(
      url,
      local.PUBLISHABLE_KEY!,
      options,
    );
    await database.auth.signInWithPassword({ email, password });
    await provide({ email, password, database });
    await admin.auth.admin.deleteUser(data.user.id);
  },

  home: async ({ page, person }, provide) => {
    await logIn(page, person.email, person.password);
    await page.waitForURL("/");
    await provide();
  },
});

export { expect } from "@playwright/test";
