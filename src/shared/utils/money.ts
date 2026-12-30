import { defaultLocale } from "../i18n/config";

/*
 * Money is stored in whole cents. This is the only place where typed text
 * becomes cents, and cents become text.
 */

const euros = new Intl.NumberFormat(defaultLocale, {
  style: "currency",
  currency: "EUR",
  useGrouping: "always",
});

/** 124050 becomes "1 240,50 €", to read. */
export function showCents(cents: number): string {
  return euros.format(cents / 100);
}

const changes = new Intl.NumberFormat(defaultLocale, {
  style: "currency",
  currency: "EUR",
  useGrouping: "always",
  signDisplay: "exceptZero",
});

/** 2500 becomes "+25,00 €" and -980 becomes "-9,80 €". */
export function showChange(cents: number): string {
  return changes.format(cents / 100);
}

/**
 * Reads an amount as people type it in Portugal, also below zero. Gives null
 * if it isn't one.
 */
export function parseCents(text: string): number | null {
  const typed = text
    .replace(/[\s€]/g, "")
    .replace(/^[-−]/, "")
    .replace(/^,(?=\d)/, "0,");
  const isNegative = /^\s*[-−]/.test(text);

  const match =
    // 18 | 18,6 | 18,60 | 1250 | 1.250,00
    typed.match(/^([1-9]\d{0,2}(?:\.\d{3})+|\d+)(?:,(\d{0,2}))?$/) ??
    // 18.60, as some keyboards and people write it
    typed.match(/^(\d+)\.(\d{1,2})$/);
  if (!match) return null;

  const [, euros = "", decimals = ""] = match;
  const cents = Number(euros.replaceAll(".", "") + decimals.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents)) return null;

  return isNegative && cents > 0 ? -cents : cents;
}

/** 1860 becomes "18,60", ready to be edited in a field. */
export function centsToText(cents: number): string {
  const digits = String(Math.abs(cents)).padStart(3, "0");
  const sign = cents < 0 ? "-" : "";

  return `${sign}${digits.slice(0, -2)},${digits.slice(-2)}`;
}
