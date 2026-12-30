import type { useTranslations } from "next-intl";
import { centsToText } from "@/shared/utils/money";
import type { Entry } from "./entry";

/**
 * Movements as a table that opens in Excel and Numbers in Portugal: columns
 * with ";", cents with ",", and a first mark that says it has accents.
 */
export function writeCsv(
  entries: Entry[],
  t: ReturnType<typeof useTranslations<"finance.entries">>,
): string {
  const rows = [
    [
      t("day"),
      t("kind"),
      t("amount"),
      t("csv.ownShare"),
      t("account"),
      t("csv.toAccount"),
      t("category"),
      t("csv.person"),
      t("note"),
    ],
    ...entries.map((entry) => [
      entry.day,
      t(`kinds.${entry.kind}`),
      centsToText(entry.cents),
      centsToText(entry.ownCents),
      writeText(entry.accountName),
      writeText(entry.toAccountName),
      writeText(entry.categoryName),
      writeText(entry.personName),
      writeText(entry.note),
    ]),
  ];

  return `\uFEFF${rows.map((row) => row.map(quote).join(";")).join("\r\n")}\r\n`;
}

/** Text that starts like a formula would run in Excel. The "'" stops it. */
function writeText(text: string | null) {
  return text && /^[=+\-@\t\r]/.test(text) ? `'${text}` : (text ?? "");
}

function quote(text: string) {
  return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
