import { defaultLocale } from "@/shared/i18n/config";
import { weekStart } from "@/shared/utils/date";

export type Weight = { day: string; grams: number };

const lightest = 20_000;
const heaviest = 400_000;

const kilos = new Intl.NumberFormat(defaultLocale, {
  style: "unit",
  unit: "kilogram",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** 78100 becomes "78,1 kg". */
export function showKilos(grams: number): string {
  return kilos.format(grams / 1000);
}

/** -500 becomes "−0,5 kg" and 500 becomes "+0,5 kg". */
export function showKilosChange(grams: number): string {
  const rounded = Math.round(grams / 100);
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";

  return sign + showKilos(Math.abs(rounded) * 100);
}

/** 78100 becomes "78,1", ready to be edited in a field. */
export function gramsToText(grams: number): string {
  return (grams / 1000).toFixed(1).replace(".", ",");
}

/** Reads "78,1", "78.1" or "78 kg". Gives null if it can't be a weight. */
export function parseGrams(text: string): number | null {
  const match = text
    .toLowerCase()
    .replace(/\s|kg/g, "")
    .match(/^(\d{2,3})(?:[.,](\d))?$/);
  if (!match) return null;
  const grams = Number(match[1]) * 1000 + Number(match[2] ?? 0) * 100;

  return grams >= lightest && grams <= heaviest ? grams : null;
}

/** The average of each week that has a weight, the newest first. */
export function averageWeeks(weights: Weight[]) {
  const weeks = new Map<string, number[]>();
  for (const { day, grams } of weights) {
    const monday = weekStart(day);
    weeks.set(monday, [...(weeks.get(monday) ?? []), grams]);
  }

  return [...weeks]
    .map(([monday, all]) => ({
      monday,
      grams: all.reduce((sum, one) => sum + one, 0) / all.length,
    }))
    .sort((a, b) => b.monday.localeCompare(a.monday));
}
