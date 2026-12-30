import { parseCents } from "@/shared/utils/money";

export const splitMethods = ["equal", "exact", "percent", "shares"] as const;

export type SplitMethod = (typeof splitMethods)[number];

type Share = { person: string; value: number };

/** How an expense is divided, as the database function `save_entry` takes it. */
export type Split = {
  by: "parts" | "exact";
  /** Your weight beside the others, when it is by parts. */
  own: number;
  shares: Share[];
};

type TypedShare = { person: string; text: string };

/**
 * Reads what was typed for each person. An empty field is nothing, or one
 * share. Gives null if something isn't a number, or passes 100%.
 */
export function readSplit(
  method: SplitMethod,
  others: TypedShare[],
  ownText = "",
): Split | null {
  if (method === "equal") {
    return {
      by: "parts",
      own: 1,
      shares: others.map(({ person }) => ({ person, value: 1 })),
    };
  }

  const read = method === "shares" ? readShares : readHundredths;
  const shares: Share[] = [];
  for (const { person, text } of others) {
    const value = read(text);
    if (value === null) return null;
    shares.push({ person, value });
  }
  if (method === "exact") return { by: "exact", own: 0, shares };

  const sum = shares.reduce((total, { value }) => total + value, 0);
  const own = method === "percent" ? 100_00 - sum : readShares(ownText);
  if (own === null || own < 0 || own + sum === 0) return null;

  return { by: "parts", own, shares };
}

/**
 * What each person pays. The others are rounded down, so the extra cent is
 * yours. The database does the same when it saves. Null if it passes the total.
 */
export function divide(cents: number, { by, own, shares }: Split) {
  const all = shares.reduce((total, { value }) => total + value, own);
  const others = shares.map(({ person, value }) => ({
    person,
    cents: by === "exact" ? value : Math.floor((cents * value) / all),
  }));
  const ownCents = others.reduce((rest, share) => rest - share.cents, cents);

  return ownCents < 0 ? null : { ownCents, others };
}

/** Whether these parts are what an equal split would give. */
export function isEqualSplit(cents: number, others: { cents: number }[]) {
  const part = Math.floor(cents / (others.length + 1));

  return others.every((share) => share.cents === part);
}

/** Money and percentages: "33,33" is 3333. */
function readHundredths(text: string) {
  const value = text.trim() === "" ? 0 : parseCents(text);

  return value === null || value < 0 ? null : value;
}

function readShares(text: string) {
  if (text.trim() === "") return 1;

  return /^\s*\d{1,3}\s*$/.test(text) ? Number(text) : null;
}
