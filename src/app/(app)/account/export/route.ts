import { readEverything } from "@/features/account/server/account";
import { giveFile } from "@/shared/utils/file";
import { today } from "@/shared/utils/date";

export async function GET() {
  const day = today();
  const everything = { day, ...Object(await readEverything()) };

  return giveFile(
    `liflow-${day}.json`,
    "application/json",
    JSON.stringify(everything, null, 2),
  );
}
