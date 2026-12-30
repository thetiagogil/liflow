import { getTranslations } from "next-intl/server";
import { writeCsv } from "@/modules/finance/entries/domain/csv";
import { readEntries } from "@/modules/finance/entries/server/entries";
import { today } from "@/shared/utils/date";
import { giveFile } from "@/shared/utils/file";

export async function GET() {
  const [t, entries] = await Promise.all([
    getTranslations("finance.entries"),
    readEntries({ limit: Infinity }),
  ]);

  return giveFile(
    `liflow-movimentos-${today()}.csv`,
    "text/csv",
    writeCsv(entries, t),
  );
}
