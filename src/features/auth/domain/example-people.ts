/** Someone from supabase/seed.sql, who exists only on the computer. */
export type ExamplePerson = {
  name: string;
  has: "everything" | "nothing";
  email: string;
  password: string;
};

const password = "liflow-local";

const examplePeople: ExamplePerson[] = [
  { name: "Ana", has: "everything", email: "ana@example.com", password },
  { name: "Rui", has: "nothing", email: "rui@example.com", password },
];

/**
 * Who the login page can offer: nobody, unless this is the development server
 * and it uses the local database. Only the server may import this file, so the
 * emails and the password never reach a browser from the built app.
 */
export function readExamplePeople(): ExamplePerson[] {
  // Written out in full, because Next.js replaces these names in the build.
  if (process.env.NODE_ENV !== "development") return [];

  const address = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const isLocal =
    URL.canParse(address) &&
    ["localhost", "127.0.0.1"].includes(new URL(address).hostname);

  return isLocal ? examplePeople : [];
}
