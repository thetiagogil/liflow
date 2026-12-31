import { readDates } from "@/features/calendar/server/dates";
import { HomeView } from "@/features/home/components/home-view";
import { readHabits } from "@/features/goals/server/habits";
import { readModules } from "@/features/shell/server/modules";
import { addDays, today } from "@/shared/utils/date";

export default async function HomePage() {
  const day = today();
  const modules = await readModules();
  const [dates, habits, ...blocks] = await Promise.all([
    readDates(modules, day, addDays(day, 13)),
    readHabits(day),
    ...modules.map(async (module) => ({
      module,
      home: await module.loadHome(),
    })),
  ]);

  return <HomeView today={day} {...{ blocks, habits, dates }} />;
}
