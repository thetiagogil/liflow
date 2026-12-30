import { afterEach, expect, test, vi } from "vitest";
import { readExamplePeople } from "./example-people";

afterEach(() => vi.unstubAllEnvs());

test.each([
  ["development", "http://127.0.0.1:54721", 2],
  ["development", "http://localhost:54721", 2],
  ["development", "https://project.supabase.co", 0],
  ["development", "https://localhost.example.com", 0],
  ["development", "", 0],
  ["production", "http://127.0.0.1:54721", 0],
])("in %s with %s there are %i example people", (mode, address, count) => {
  vi.stubEnv("NODE_ENV", mode);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", address);

  expect(readExamplePeople()).toHaveLength(count);
});
