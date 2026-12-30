import { readDates } from "@/features/calendar/server/dates";
import { HomeView } from "@/features/home/components/home-view";
import { modules } from "@/features/shell/domain/modules";
import { addDays, today } from "@/shared/utils/date";

export default async function HomePage() {
  const day = today();
  const [dates, ...blocks] = await Promise.all([
    readDates(modules, day, addDays(day, 13)),
    ...modules.map(async (module) => ({
      module,
      home: await module.loadHome(),
    })),
  ]);

  return <HomeView today={day} blocks={blocks} dates={dates} />;
}
