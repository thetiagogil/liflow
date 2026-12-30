import { parseCents } from "@/shared/utils/money";
import type { CategoryKind } from "../../categories/domain/category";

/** An earlier entry, to learn which category its words go with. */
export type PastEntry = {
  note: string;
  kind: CategoryKind;
  categoryId: string;
};

type Known = {
  people: { id: string; name: string }[];
  categories: { id: string; kind: CategoryKind; name: string }[];
  /** The newest first. */
  past: PastEntry[];
};

export type ReadLine = {
  cents: number;
  note: string;
  kind: CategoryKind;
  categoryId: string | null;
  /** The saved people whose names are in the line. */
  personIds: string[];
};

/** Words that say nothing about what was bought. */
const emptyWords = new Set(
  "com para por uma uns umas dos das nos nas pelo pela que meu minha".split(
    " ",
  ),
);

/**
 * Reads a line such as "18,60 jantar com a Ana". Gives null while there is no
 * amount in it.
 */
export function readLine(line: string, known: Known): ReadLine | null {
  const amount = findAmount(line);
  if (!amount) return null;

  const words = split(amount.rest);
  const people = known.people.filter(({ name }) =>
    contains(words, split(name)),
  );
  const names = new Set(people.flatMap(({ name }) => split(name)));
  const category = guessCategory(
    words.filter((word) => !names.has(word)),
    known,
  );

  return {
    cents: amount.cents,
    note: amount.rest.charAt(0).toUpperCase() + amount.rest.slice(1),
    kind: category?.kind ?? "expense",
    categoryId: category?.id ?? null,
    personIds: people.map(({ id }) => id),
  };
}

/** A number on its own, with thousands, cents and the euro sign if it has them. */
const number =
  /(?<![\p{L}\d.,])(€\s?)?(\d{1,3}(?: \d{3})+(?=,|\s?€|\s?euros?\b)(?:,\d{1,2})?|\d[\d.]*(?:,\d{1,2})?)(\s?€|\s?euros?\b)?(?![\p{L}\d%]|[.,]\d)/giu;

/**
 * The amount and the words around it. In "2 cafés 1,80", it is the one that
 * looks like money: with the euro sign, or else with cents.
 */
function findAmount(line: string) {
  const found = [...line.matchAll(number)]
    .map((match) => {
      const [text, before, digits = "", after] = match;
      const hasCents = /[.,]\d{1,2}$/.test(digits);

      return {
        cents: parseCents(digits.replace(/\.$/, "")) ?? 0,
        rank: before || after ? 2 : hasCents ? 1 : 0,
        start: match.index,
        end: match.index + text.length,
      };
    })
    .filter(({ cents }) => cents > 0)
    .sort((a, b) => b.rank - a.rank);
  const [best] = found;
  if (!best) return null;

  const rest = `${line.slice(0, best.start)} ${line.slice(best.end)}`
    .replace(/\s+/g, " ")
    .replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, "")
    .replace(/^de /i, "");

  return { cents: best.cents, rest };
}

/** The category whose name or earlier entries share most words with these. */
function guessCategory(words: string[], { categories, past }: Known) {
  const wanted = new Set(
    words.filter((word) => word.length > 2 && !emptyWords.has(word)),
  );
  const examples = [
    ...past.map(({ note, categoryId }) => ({ text: note, id: categoryId })),
    ...categories.map(({ id, name }) => ({ text: name, id })),
  ];

  let best = { score: 0, id: "" };
  for (const { text, id } of examples) {
    const score = new Set(split(text).filter((word) => wanted.has(word))).size;
    const isOpen = categories.some((category) => category.id === id);
    // Only more words win, so the newest entry decides a tie.
    if (isOpen && score > best.score) best = { score, id };
  }

  return categories.find(({ id }) => id === best.id);
}

/** Small letters without accents, and no signs. */
function split(text: string): string[] {
  return (
    text
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .match(/[\p{L}\d]+/gu) ?? []
  );
}

function contains(words: string[], name: string[]) {
  return (
    name.length > 0 &&
    words.some((_, start) => name.every((word, i) => words[start + i] === word))
  );
}
